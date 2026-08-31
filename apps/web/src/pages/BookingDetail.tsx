import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getBooking, updateBookingStatus, completeBooking } from '../services/bookingService'
import { createNotification } from '../services/notificationService'
import { getOrCreateConversation } from '../services/messageService'
import type { BookingDoc } from '../lib/types'
import { PageLoader } from '../components/Spinner'

const CHECKS = [
  'Equipment condition verified',
  'All attachments present',
  'Fuel level checked',
  'Engine hours recorded',
  'Digital contract signed',
]

const STATUS_STEPS = ['Confirmed', 'Picked Up', 'In Use', 'Returned'] as const

function stepIndex(status: BookingDoc['status']): number {
  switch (status) {
    case 'confirmed':
      return 0
    case 'active':
      return 2
    case 'completed':
      return 4
    default:
      return -1
  }
}

function StatusBadge({ status }: { status: BookingDoc['status'] }) {
  const styles: Record<string, string> = {
    active: 'bg-[rgba(34,165,93,0.15)] text-agri-success',
    confirmed: 'bg-agri-warning text-agri-amber',
    pending: 'bg-agri-warning text-agri-amber',
    completed: 'bg-[#F0F0EE] text-agri-text-muted',
    cancelled: 'bg-red-50 text-red-500',
  }
  return (
    <span
      className={`text-[11px] font-bold px-2.5 py-1 rounded-badge capitalize ${styles[status] ?? styles.completed}`}
    >
      {status}
    </span>
  )
}

function formatDate(ts: { toDate?: () => Date } | null | undefined): string {
  if (!ts || typeof ts.toDate !== 'function') return '—'
  return ts
    .toDate()
    .toLocaleDateString('en-ZM', { day: 'numeric', month: 'short', year: 'numeric' })
}

function initials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(p => p[0])
      .join('')
      .toUpperCase() || '?'
  )
}

export function BookingDetail() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const [booking, setBooking] = useState<BookingDoc | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [checks, setChecks] = useState(CHECKS.map((_, i) => i < 3))
  const [messaging, setMessaging] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    if (!id) {
      setNotFound(true)
      setLoading(false)
      return
    }
    getBooking(id)
      .then(b => {
        if (!b) setNotFound(true)
        else setBooking(b)
      })
      .finally(() => setLoading(false))
  }, [id])

  function toggleCheck(i: number) {
    setChecks(prev => prev.map((v, idx) => (idx === i ? !v : v)))
  }

  if (loading) return <PageLoader />

  if (notFound || !booking) {
    return (
      <div className="min-h-screen bg-agri-canvas flex flex-col items-center justify-center gap-4">
        <p className="font-sora font-bold text-[18px] text-agri-text-primary">Booking not found</p>
        <button
          onClick={() => navigate('/bookings')}
          className="text-agri-green font-semibold hover:underline"
        >
          Back to My Bookings
        </button>
      </div>
    )
  }

  const step = stepIndex(booking.status)
  const isOwner = user?.uid === booking.ownerId
  const otherPartyName = isOwner ? booking.renterName : booking.ownerName
  const commission = Math.round(booking.totalAmount * 0.14)
  const net = booking.totalAmount - commission

  async function handleMessage() {
    if (!user || !booking) return
    setMessaging(true)
    try {
      const convId = await getOrCreateConversation(
        { uid: user.uid, name: user.name || 'User' },
        isOwner
          ? { uid: booking.renterId, name: booking.renterName }
          : { uid: booking.ownerId, name: booking.ownerName },
        booking.equipmentId,
        booking.equipmentName
      )
      navigate(`/messages?conv=${convId}`)
    } finally {
      setMessaging(false)
    }
  }

  async function handleAccept() {
    if (!booking) return
    setActionLoading(true)
    try {
      await updateBookingStatus(booking.id, 'confirmed')
      await createNotification({
        userId: booking.renterId,
        type: 'booking_confirmed',
        title: 'Booking Confirmed',
        body: `Your booking for ${booking.equipmentName} has been confirmed by the owner.`,
        link: `/bookings/${booking.id}`,
        read: false,
      })
      setBooking({ ...booking, status: 'confirmed' })
    } finally {
      setActionLoading(false)
    }
  }

  async function handleDecline() {
    if (!booking) return
    setActionLoading(true)
    try {
      await updateBookingStatus(booking.id, 'cancelled')
      await createNotification({
        userId: booking.renterId,
        type: 'booking_declined',
        title: 'Booking Declined',
        body: `Your booking request for ${booking.equipmentName} was not accepted by the owner.`,
        link: '/bookings',
        read: false,
      })
      setBooking({ ...booking, status: 'cancelled' })
    } finally {
      setActionLoading(false)
    }
  }

  async function handleCancel() {
    if (!booking) return
    setActionLoading(true)
    try {
      await updateBookingStatus(booking.id, 'cancelled')
      await createNotification({
        userId: booking.ownerId,
        type: 'system',
        title: 'Booking Cancelled',
        body: `${booking.renterName} cancelled their booking for ${booking.equipmentName}.`,
        link: '/owner/dashboard',
        read: false,
      })
      setBooking({ ...booking, status: 'cancelled' })
    } finally {
      setActionLoading(false)
    }
  }

  async function handlePickup() {
    if (!booking) return
    setActionLoading(true)
    try {
      await updateBookingStatus(booking.id, 'active')
      await createNotification({
        userId: booking.renterId,
        type: 'system',
        title: 'Equipment Picked Up',
        body: `Your rental of ${booking.equipmentName} is now active.`,
        link: `/bookings/${booking.id}`,
        read: false,
      })
      setBooking({ ...booking, status: 'active' })
    } finally {
      setActionLoading(false)
    }
  }

  async function handleComplete() {
    if (!booking) return
    setActionLoading(true)
    try {
      await completeBooking(booking.id)
      await createNotification({
        userId: booking.renterId,
        type: 'booking_completed',
        title: 'Booking Completed',
        body: `Your rental of ${booking.equipmentName} is complete. You can leave a review from My Bookings.`,
        link: '/bookings',
        read: false,
      })
      setBooking({ ...booking, status: 'completed', paymentStatus: 'paid' })
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-agri-canvas">
      <header className="h-16 bg-white border-b border-agri-card-border flex items-center px-6 gap-3">
        <button
          onClick={() => navigate(isOwner ? '/owner/dashboard' : '/bookings')}
          className="flex items-center gap-2 text-agri-text-secondary hover:text-agri-text-primary transition-colors"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M19 12H5m7-7-7 7 7 7" />
          </svg>
          <span className="text-[14px] font-medium">{isOwner ? 'Dashboard' : 'My Bookings'}</span>
        </button>
        <span className="text-agri-card-border">·</span>
        <span className="text-[13px] font-mono text-agri-text-muted">
          {booking.id.slice(0, 8).toUpperCase()}
        </span>
      </header>

      <div className="max-w-[1100px] mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-[1fr_330px] gap-8">
        <div className="space-y-5">
          {/* Equipment strip */}
          <div className="bg-white rounded-2xl border border-agri-card-border p-5 flex gap-4">
            <div
              className="w-[130px] h-20 rounded-xl shrink-0"
              style={{
                background:
                  booking.equipmentGradient || 'linear-gradient(135deg, #122A1C, #2D6B45)',
              }}
            />
            <div className="flex-1">
              <div className="flex justify-between">
                <div>
                  <h2 className="font-sora font-bold text-[16px] text-agri-text-primary">
                    {booking.equipmentName}
                  </h2>
                  <p className="text-[12px] text-agri-text-muted mt-0.5">
                    {isOwner ? `Rented by ${booking.renterName}` : `Owner: ${booking.ownerName}`}
                  </p>
                </div>
                <StatusBadge status={booking.status} />
              </div>
              <p className="text-[12px] text-agri-text-secondary mt-2">
                {formatDate(booking.startDate)} – {formatDate(booking.endDate)} · {booking.days} day
                {booking.days > 1 ? 's' : ''} · {booking.district}, {booking.province}
              </p>
            </div>
          </div>

          {/* Status timeline */}
          {booking.status !== 'pending' && booking.status !== 'cancelled' && (
            <div className="bg-white rounded-2xl border border-agri-card-border p-5">
              <h3 className="font-sora font-bold text-[14px] text-agri-text-primary mb-4">
                Rental Progress
              </h3>
              <div className="flex items-center">
                {STATUS_STEPS.map((stage, i) => (
                  <div key={stage} className="flex-1 flex flex-col items-center relative">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold border-2 z-10 bg-white ${i <= step ? 'bg-agri-green border-agri-green text-white' : 'border-agri-card-border text-agri-text-muted'}`}
                      style={i <= step ? { background: '#2D5C40' } : {}}
                    >
                      {i < step ? (
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="white"
                          strokeWidth="3"
                        >
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      ) : i === step ? (
                        '●'
                      ) : (
                        i + 1
                      )}
                    </div>
                    <span
                      className={`text-[11px] mt-1 font-medium text-center ${i === step ? 'text-agri-amber' : i < step ? 'text-agri-success' : 'text-agri-text-muted'}`}
                    >
                      {stage}
                    </span>
                    {i < STATUS_STEPS.length - 1 && (
                      <div
                        className={`absolute top-[18px] left-1/2 w-full h-0.5 ${i < step ? 'bg-agri-green' : 'bg-agri-card-border'}`}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cancelled banner */}
          {booking.status === 'cancelled' && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="2.5"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </div>
              <p className="text-[13px] text-red-700 font-medium">This booking was cancelled.</p>
            </div>
          )}

          {/* Pending banner */}
          {booking.status === 'pending' && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <p className="text-[13px] text-amber-700 font-medium">
                {isOwner
                  ? 'This booking is waiting for your approval.'
                  : 'Waiting for the owner to confirm your booking.'}
              </p>
            </div>
          )}

          {/* Status actions */}
          {booking.status === 'pending' && isOwner && (
            <div className="flex gap-3">
              <button
                onClick={handleAccept}
                disabled={actionLoading}
                className="flex-1 py-3 bg-agri-green hover:bg-[#245234] text-white font-semibold rounded-xl text-[13px] transition-colors disabled:opacity-50"
              >
                {actionLoading ? 'Working…' : 'Accept Booking'}
              </button>
              <button
                onClick={handleDecline}
                disabled={actionLoading}
                className="flex-1 py-3 border-2 border-red-200 text-red-500 font-semibold rounded-xl text-[13px] hover:bg-red-50 transition-colors disabled:opacity-50"
              >
                Decline
              </button>
            </div>
          )}
          {booking.status === 'pending' && !isOwner && (
            <button
              onClick={handleCancel}
              disabled={actionLoading}
              className="w-full py-3 border-2 border-red-200 text-red-500 font-semibold rounded-xl text-[13px] hover:bg-red-50 transition-colors disabled:opacity-50"
            >
              {actionLoading ? 'Working…' : 'Cancel Request'}
            </button>
          )}
          {booking.status === 'confirmed' && isOwner && (
            <button
              onClick={handlePickup}
              disabled={actionLoading}
              className="w-full py-3 bg-agri-green hover:bg-[#245234] text-white font-semibold rounded-xl text-[13px] transition-colors disabled:opacity-50"
            >
              {actionLoading ? 'Working…' : 'Mark as Picked Up'}
            </button>
          )}
          {booking.status === 'confirmed' && !isOwner && (
            <button
              onClick={handleCancel}
              disabled={actionLoading}
              className="w-full py-3 border-2 border-red-200 text-red-500 font-semibold rounded-xl text-[13px] hover:bg-red-50 transition-colors disabled:opacity-50"
            >
              {actionLoading ? 'Working…' : 'Cancel Booking'}
            </button>
          )}
          {booking.status === 'active' && isOwner && (
            <button
              onClick={handleComplete}
              disabled={actionLoading}
              className="w-full py-3 bg-agri-green hover:bg-[#245234] text-white font-semibold rounded-xl text-[13px] transition-colors disabled:opacity-50"
            >
              {actionLoading ? 'Working…' : 'Mark as Returned & Complete'}
            </button>
          )}

          {/* Handover checklist */}
          {(booking.status === 'active' || booking.status === 'completed') && (
            <div className="bg-white rounded-2xl border border-agri-card-border p-5">
              <h3 className="font-sora font-bold text-[15px] text-agri-text-primary mb-4">
                Digital Handover Checklist
              </h3>
              <div className="space-y-2">
                {CHECKS.map((item, i) => (
                  <label
                    key={item}
                    className="flex items-center gap-3 bg-agri-canvas rounded-xl p-3 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checks[i]}
                      onChange={() => toggleCheck(i)}
                      className="w-4 h-4 rounded accent-agri-green"
                    />
                    <span
                      className={`text-[13px] ${checks[i] ? 'line-through text-agri-text-muted' : 'text-agri-text-primary'}`}
                    >
                      {item}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Amount card */}
          <div className="bg-agri-green rounded-2xl p-5 text-white">
            <p className="text-white/70 text-[12px] font-semibold uppercase tracking-wide mb-1">
              Total Amount
            </p>
            <p className="font-sora font-extrabold text-[28px]">
              K{booking.totalAmount.toLocaleString()}
            </p>
            <p className="text-white/60 text-[12px] mt-2">
              {isOwner
                ? `Net payout: K${net.toLocaleString()} after 14% commission`
                : 'Held in escrow until return'}
            </p>
          </div>

          {/* Payment breakdown */}
          <div className="bg-white rounded-2xl border border-agri-card-border p-5">
            <h3 className="font-sora font-bold text-[14px] text-agri-text-primary mb-3">
              Payment Breakdown
            </h3>
            <div className="space-y-2">
              {[
                [
                  `Base rate (${booking.days}d × K${booking.pricePerDay.toLocaleString()})`,
                  booking.days * booking.pricePerDay,
                ],
              ].map(([k, v]) => (
                <div key={k as string} className="flex justify-between text-[13px]">
                  <span className="text-agri-text-muted">{k}</span>
                  <span className="text-agri-text-secondary">
                    K{(v as number).toLocaleString()}
                  </span>
                </div>
              ))}
              {booking.totalAmount !== booking.days * booking.pricePerDay && (
                <div className="flex justify-between text-[13px]">
                  <span className="text-agri-text-muted">Add-ons / fees</span>
                  <span className="text-agri-text-secondary">
                    K{(booking.totalAmount - booking.days * booking.pricePerDay).toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[13px] border-t border-agri-card-border pt-2 font-bold">
                <span className="text-agri-text-primary">Total</span>
                <span className="text-agri-green font-sora">
                  K{booking.totalAmount.toLocaleString()}
                </span>
              </div>
              {isOwner && (
                <div className="flex justify-between text-[13px]">
                  <span className="text-agri-text-muted">Commission (14%)</span>
                  <span className="text-red-500">-K{commission.toLocaleString()}</span>
                </div>
              )}
            </div>
          </div>

          {/* Contact card */}
          <div className="bg-white rounded-2xl border border-agri-card-border p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-agri-green flex items-center justify-center text-white font-bold text-[13px]">
                {initials(otherPartyName)}
              </div>
              <div>
                <p className="font-sora font-bold text-[14px] text-agri-text-primary">
                  {otherPartyName}
                </p>
                <p className="text-[12px] text-agri-text-muted">
                  {isOwner ? 'Renter' : 'Equipment Owner'}
                </p>
              </div>
            </div>
            <button
              onClick={handleMessage}
              disabled={messaging}
              className="w-full bg-agri-soft-green text-agri-green font-semibold text-[13px] py-2.5 rounded-xl hover:bg-agri-soft-green/80 transition-colors disabled:opacity-50"
            >
              {messaging ? 'Opening…' : 'Send Message'}
            </button>
          </div>

          {/* Dispute */}
          {(booking.status === 'active' || booking.status === 'confirmed') && (
            <button className="w-full py-3 border-2 border-red-200 text-red-500 font-semibold rounded-xl text-[13px] hover:bg-red-50 transition-colors">
              Raise Dispute
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
