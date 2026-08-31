import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { subscribeOwnerEquipment } from '../services/equipmentService'
import { subscribeOwnerBookings, updateBookingStatus } from '../services/bookingService'
import { createNotification } from '../services/notificationService'
import type { EquipmentDoc, BookingDoc } from '../lib/types'
import { PageLoader } from '../components/Spinner'

type Tab = 'overview' | 'listings' | 'bookings' | 'earnings'

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    active: 'bg-[rgba(34,165,93,0.15)] text-agri-success',
    confirmed: 'bg-agri-warning text-agri-amber',
    pending: 'bg-agri-warning text-agri-amber',
    completed: 'bg-[#F0F0EE] text-agri-text-muted',
    cancelled: 'bg-[#FEE2E2] text-red-600',
  }
  return (
    <span
      className={`text-[11px] font-bold px-2.5 py-1 rounded-badge capitalize ${styles[status] || styles.completed}`}
    >
      {status}
    </span>
  )
}

export function OwnerDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const locationState = location.state as { justSignedIn?: boolean; userName?: string } | null
  const [showWelcome, setShowWelcome] = useState(!!locationState?.justSignedIn)
  const [bannerLeaving, setBannerLeaving] = useState(false)
  const [bannerFirstName] = useState((locationState?.userName ?? null)?.split(' ')[0] ?? null)
  const [tab, setTab] = useState<Tab>('overview')

  useEffect(() => {
    if (locationState?.justSignedIn) {
      window.history.replaceState({}, '', location.pathname)
    }
  }, [])

  function dismissBanner() {
    setBannerLeaving(true)
    setTimeout(() => {
      setShowWelcome(false)
      setBannerLeaving(false)
    }, 260)
  }

  useEffect(() => {
    if (!showWelcome) return
    const t = setTimeout(() => dismissBanner(), 4000)
    return () => clearTimeout(t)
  }, [showWelcome])
  const [bookingFilter, setBookingFilter] = useState<'All' | 'pending' | 'active' | 'completed'>(
    'All'
  )
  const [listings, setListings] = useState<EquipmentDoc[]>([])
  const [bookings, setBookings] = useState<BookingDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [approving, setApproving] = useState<Set<string>>(new Set())
  const [declineTarget, setDeclineTarget] = useState<BookingDoc | null>(null)
  const [declining, setDeclining] = useState(false)

  useEffect(() => {
    if (!user) return
    let eqReady = false,
      bkReady = false
    const unsubEq = subscribeOwnerEquipment(user.uid, data => {
      setListings(data)
      eqReady = true
      if (eqReady && bkReady) setLoading(false)
    })
    const unsubBk = subscribeOwnerBookings(user.uid, data => {
      setBookings(data)
      bkReady = true
      if (eqReady && bkReady) setLoading(false)
    })
    return () => {
      unsubEq()
      unsubBk()
    }
  }, [user])

  const filteredBookings =
    bookingFilter === 'All' ? bookings : bookings.filter(b => b.status === bookingFilter)
  const totalEarnings = bookings
    .filter(b => b.status === 'completed')
    .reduce((s, b) => s + b.totalAmount, 0)
  const activeBookings = bookings.filter(
    b => b.status === 'active' || b.status === 'confirmed'
  ).length
  const pendingBookings = bookings.filter(b => b.status === 'pending').length

  async function handleApprove(booking: BookingDoc) {
    setApproving(prev => new Set(prev).add(booking.id))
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
    } finally {
      setApproving(prev => {
        const next = new Set(prev)
        next.delete(booking.id)
        return next
      })
    }
  }

  async function handleDeclineConfirm() {
    if (!declineTarget) return
    setDeclining(true)
    try {
      await updateBookingStatus(declineTarget.id, 'cancelled')
      await createNotification({
        userId: declineTarget.renterId,
        type: 'booking_declined',
        title: 'Booking Declined',
        body: `Your booking request for ${declineTarget.equipmentName} was not accepted by the owner.`,
        link: '/bookings',
        read: false,
      })
      setDeclineTarget(null)
    } finally {
      setDeclining(false)
    }
  }

  function formatDate(ts: { toDate?: () => Date } | null | undefined): string {
    if (!ts || typeof ts.toDate !== 'function') return '—'
    return ts.toDate().toLocaleDateString('en-ZM', { day: 'numeric', month: 'short' })
  }

  const navItems: { key: Tab; label: string; badge?: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'listings', label: 'My Listings' },
    {
      key: 'bookings',
      label: 'Bookings',
      badge: pendingBookings > 0 ? String(pendingBookings) : undefined,
    },
    { key: 'earnings', label: 'Earnings' },
  ]

  function NavIcon({ tab: t }: { tab: Tab }) {
    if (t === 'overview')
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
        </svg>
      )
    if (t === 'listings')
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
          <line x1="7" y1="7" x2="7.01" y2="7" />
        </svg>
      )
    if (t === 'bookings')
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      )
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
      </svg>
    )
  }

  if (loading) return <PageLoader />

  const firstName = bannerFirstName

  return (
    <div className="min-h-screen flex">
      {showWelcome && (
        <div
          className={`fixed top-5 left-1/2 z-[100] flex items-center gap-3 px-5 py-3 bg-agri-green text-white shadow-2xl rounded-2xl ${bannerLeaving ? 'animate-banner-out' : 'animate-banner-in'}`}
          style={{ transform: 'translateX(-50%)' }}
        >
          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <p className="font-semibold text-[14px] whitespace-nowrap">
            Welcome back{firstName ? `, ${firstName}` : ''}!
          </p>
          <button
            onClick={dismissBanner}
            className="ml-2 text-white/60 hover:text-white transition-colors shrink-0"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
      <aside
        className="w-[240px] shrink-0 flex flex-col sticky top-0 h-screen overflow-y-auto"
        style={{ background: '#1A3328' }}
      >
        <div className="p-6 border-b border-white/10">
          <Link to="/" className="flex items-center gap-2 no-underline mb-6">
            <div className="w-7 h-7 rounded-lg bg-agri-green flex items-center justify-center">
              <span className="text-white font-sora font-bold text-xs">AR</span>
            </div>
            <span className="font-sora font-bold text-white">AgriRent</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-agri-green flex items-center justify-center text-white font-sora font-bold text-[14px] overflow-hidden shrink-0">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.name ?? ''}
                  className="w-full h-full object-cover"
                />
              ) : (
                (() => {
                  const n = user?.name ?? ''
                  if (!n) return '?'
                  return n
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map(p => p[0])
                    .join('')
                    .toUpperCase()
                })()
              )}
            </div>
            <div>
              <p className="font-semibold text-white text-[14px] leading-tight">
                {user?.name || 'Equipment Owner'}
              </p>
              <p className="text-white/50 text-[11px]">Equipment Owner</p>
            </div>
          </div>
        </div>

        <nav className="p-4 flex-1">
          {navItems.map(item => (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-medium transition-colors mb-1 ${
                tab === item.key
                  ? 'bg-agri-green text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              }`}
            >
              <NavIcon tab={item.key} />
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge && (
                <span className="bg-agri-amber text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
          <div className="border-t border-white/10 mt-4 pt-4">
            <Link
              to="/search"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] text-white/40 hover:text-white/60 no-underline transition-colors"
            >
              Browse as Renter
            </Link>
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] text-white/40 hover:text-white/60 transition-colors mt-1"
            >
              Sign Out
            </button>
          </div>
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-2 px-3 py-2">
            <span className="w-2 h-2 rounded-full bg-agri-success" />
            <span className="text-white/50 text-[12px]">
              {listings.filter(l => l.available).length} listings active
            </span>
          </div>
        </div>
      </aside>

      <main className="flex-1 bg-agri-canvas min-h-screen overflow-y-auto">
        <div className="bg-white border-b border-agri-card-border px-8 py-4 flex items-center justify-between">
          <h1 className="font-sora font-bold text-[20px] text-agri-text-primary capitalize">
            {tab === 'overview'
              ? 'Dashboard Overview'
              : tab === 'listings'
                ? 'My Listings'
                : tab === 'bookings'
                  ? 'Bookings'
                  : 'Earnings'}
          </h1>
          {tab === 'listings' && (
            <button
              onClick={() => navigate('/owner/add-equipment')}
              className="bg-agri-green hover:bg-[#245234] text-white font-semibold text-[13px] px-4 py-2 rounded-xl flex items-center gap-2 transition-colors"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add Equipment
            </button>
          )}
        </div>

        <div className="p-8">
          {tab === 'overview' && (
            <div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[
                  {
                    label: 'Total Earnings',
                    value: `K${totalEarnings.toLocaleString()}`,
                    sub: 'from completed bookings',
                  },
                  {
                    label: 'Active Listings',
                    value: listings.filter(l => l.available).length.toString(),
                    sub: `${listings.length} total`,
                  },
                  {
                    label: 'Active Bookings',
                    value: activeBookings.toString(),
                    sub: `${pendingBookings} pending`,
                  },
                  {
                    label: 'Avg Rating',
                    value: listings.length
                      ? (listings.reduce((s, l) => s + l.rating, 0) / listings.length).toFixed(1) +
                        ' ★'
                      : '—',
                    sub: 'across all listings',
                    green: true,
                  },
                ].map(stat => (
                  <div
                    key={stat.label}
                    className={`rounded-2xl border p-5 ${'green' in stat && stat.green ? 'bg-agri-green border-agri-green text-white' : 'bg-white border-agri-card-border'}`}
                  >
                    <p
                      className={`text-[12px] font-semibold uppercase tracking-wide mb-1 ${'green' in stat && stat.green ? 'text-white/70' : 'text-agri-text-muted'}`}
                    >
                      {stat.label}
                    </p>
                    <p
                      className={`font-sora font-extrabold text-[24px] leading-tight ${'green' in stat && stat.green ? 'text-white' : 'text-agri-text-primary'}`}
                    >
                      {stat.value}
                    </p>
                    <p
                      className={`text-[12px] mt-1 ${'green' in stat && stat.green ? 'text-white/70' : 'text-agri-success'}`}
                    >
                      {stat.sub}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-agri-card-border overflow-hidden">
                <div className="px-6 py-4 border-b border-agri-card-border flex items-center justify-between">
                  <h3 className="font-sora font-bold text-[15px] text-agri-text-primary">
                    Recent Bookings
                  </h3>
                  <button
                    onClick={() => setTab('bookings')}
                    className="text-agri-green text-[13px] font-semibold hover:underline"
                  >
                    View all
                  </button>
                </div>
                {bookings.length === 0 ? (
                  <div className="px-6 py-10 text-center text-agri-text-muted text-[14px]">
                    No bookings yet
                  </div>
                ) : (
                  <table className="w-full">
                    <thead className="bg-agri-canvas">
                      <tr>
                        {['Equipment', 'Renter', 'Dates', 'Amount', 'Status', 'Actions'].map(h => (
                          <th
                            key={h}
                            className="text-left px-6 py-3 text-[11px] font-semibold text-agri-text-muted uppercase tracking-wide"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.slice(0, 5).map(b => (
                        <tr
                          key={b.id}
                          className="border-t border-agri-card-border hover:bg-agri-canvas/50 transition-colors"
                        >
                          <td className="px-6 py-3.5 text-[13px] font-medium text-agri-text-primary">
                            {b.equipmentName}
                          </td>
                          <td className="px-6 py-3.5 text-[13px] text-agri-text-secondary">
                            {b.renterName}
                          </td>
                          <td className="px-6 py-3.5 text-[13px] text-agri-text-secondary">
                            {formatDate(b.startDate)} – {formatDate(b.endDate)}
                          </td>
                          <td className="px-6 py-3.5 text-[13px] font-semibold text-agri-text-primary">
                            K{b.totalAmount.toLocaleString()}
                          </td>
                          <td className="px-6 py-3.5">
                            <StatusBadge status={b.status} />
                          </td>
                          <td className="px-6 py-3.5">
                            {b.status === 'pending' ? (
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleApprove(b)}
                                  disabled={approving.has(b.id)}
                                  className="px-3 py-1 bg-agri-green hover:bg-[#245234] text-white text-[11px] font-bold rounded-lg transition-colors disabled:opacity-50"
                                >
                                  {approving.has(b.id) ? '…' : 'Accept'}
                                </button>
                                <button
                                  onClick={() => setDeclineTarget(b)}
                                  disabled={approving.has(b.id)}
                                  className="px-3 py-1 border border-red-300 text-red-600 hover:bg-red-50 text-[11px] font-bold rounded-lg transition-colors disabled:opacity-50"
                                >
                                  Decline
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => navigate(`/bookings/${b.id}`)}
                                className="text-[12px] font-semibold text-agri-green hover:underline"
                              >
                                View
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {tab === 'listings' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {listings.map(item => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-agri-card-border overflow-hidden"
                >
                  <div className="h-[150px] relative overflow-hidden">
                    {item.photos?.[0] ? (
                      <img
                        src={item.photos[0]}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full"
                        style={{
                          background: item.gradient || 'linear-gradient(135deg, #122A1C, #2D6B45)',
                        }}
                      />
                    )}
                    <span className="absolute top-3 left-3 bg-agri-success text-white text-[10px] font-bold px-2 py-1 rounded-badge">
                      {item.available ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-sora font-bold text-[14px] text-agri-text-primary">
                      {item.name}
                    </h3>
                    <p className="text-[12px] text-agri-text-muted mt-0.5">
                      {item.type} · {item.hp} HP
                    </p>
                    <div className="flex items-center justify-between mt-3">
                      <span className="font-sora font-bold text-[14px] text-agri-green">
                        K{item.pricePerDay.toLocaleString()}
                        <span className="text-[11px] font-normal text-agri-text-muted">/day</span>
                      </span>
                      <button
                        onClick={() => navigate(`/owner/edit-equipment/${item.id}`)}
                        className="text-[12px] font-semibold text-agri-green border border-agri-green px-3 py-1 rounded-lg hover:bg-agri-soft-green transition-colors"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <button
                onClick={() => navigate('/owner/add-equipment')}
                className="bg-white rounded-2xl border-2 border-dashed border-agri-card-border hover:border-agri-green transition-colors flex flex-col items-center justify-center gap-3 p-8 min-h-[220px] cursor-pointer"
              >
                <div className="w-12 h-12 rounded-full bg-agri-soft-green flex items-center justify-center">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#2D5C40"
                    strokeWidth="2.5"
                  >
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </div>
                <span className="font-sora font-semibold text-[14px] text-agri-green">
                  Add Equipment
                </span>
              </button>
            </div>
          )}

          {tab === 'bookings' && (
            <div>
              <div className="flex gap-2 mb-5">
                {(['All', 'pending', 'active', 'completed'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setBookingFilter(f)}
                    className={`px-4 py-2 rounded-xl text-[13px] font-semibold transition-colors border capitalize ${bookingFilter === f ? 'bg-agri-green text-white border-agri-green' : 'bg-white text-agri-text-secondary border-agri-card-border hover:border-agri-green/40'}`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              {filteredBookings.length === 0 ? (
                <div className="bg-white rounded-2xl border border-agri-card-border px-6 py-10 text-center text-agri-text-muted text-[14px]">
                  No bookings yet
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-agri-card-border overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-agri-canvas">
                      <tr>
                        {['Equipment', 'Renter', 'Dates', 'Amount', 'Status', 'Actions'].map(h => (
                          <th
                            key={h}
                            className="text-left px-5 py-3 text-[11px] font-semibold text-agri-text-muted uppercase tracking-wide"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.map(b => (
                        <tr
                          key={b.id}
                          className="border-t border-agri-card-border hover:bg-agri-canvas/50 transition-colors"
                        >
                          <td className="px-5 py-3.5 text-[13px] font-medium text-agri-text-primary">
                            {b.equipmentName}
                          </td>
                          <td className="px-5 py-3.5 text-[13px] text-agri-text-secondary">
                            {b.renterName}
                          </td>
                          <td className="px-5 py-3.5 text-[13px] text-agri-text-secondary">
                            {formatDate(b.startDate)} – {formatDate(b.endDate)}
                          </td>
                          <td className="px-5 py-3.5 text-[13px] font-semibold text-agri-text-primary">
                            K{b.totalAmount.toLocaleString()}
                          </td>
                          <td className="px-5 py-3.5">
                            <StatusBadge status={b.status} />
                          </td>
                          <td className="px-5 py-3.5">
                            {b.status === 'pending' ? (
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleApprove(b)}
                                  disabled={approving.has(b.id)}
                                  className="px-3 py-1 bg-agri-green hover:bg-[#245234] text-white text-[11px] font-bold rounded-lg transition-colors disabled:opacity-50"
                                >
                                  {approving.has(b.id) ? '…' : 'Accept'}
                                </button>
                                <button
                                  onClick={() => setDeclineTarget(b)}
                                  disabled={approving.has(b.id)}
                                  className="px-3 py-1 border border-red-300 text-red-600 hover:bg-red-50 text-[11px] font-bold rounded-lg transition-colors disabled:opacity-50"
                                >
                                  Decline
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => navigate(`/bookings/${b.id}`)}
                                className="text-[12px] font-semibold text-agri-green hover:underline"
                              >
                                View
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'earnings' &&
            (() => {
              const completedBookings = bookings.filter(b => b.status === 'completed')
              const commission = Math.round(totalEarnings * 0.14)
              const netPayout = totalEarnings - commission
              const avgBookingValue = completedBookings.length
                ? Math.round(totalEarnings / completedBookings.length)
                : 0

              // Group earnings by month
              const byMonth: Record<string, number> = {}
              completedBookings.forEach(b => {
                const date = typeof b.createdAt?.toDate === 'function' ? b.createdAt.toDate() : null
                if (!date) return
                const key = date.toLocaleDateString('en-ZM', { month: 'short', year: '2-digit' })
                byMonth[key] = (byMonth[key] || 0) + b.totalAmount
              })
              const monthEntries = Object.entries(byMonth).slice(-6)
              const maxMonth = Math.max(...monthEntries.map(([, v]) => v), 1)

              return (
                <div className="space-y-6">
                  {/* Summary cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      {
                        label: 'Gross Earnings',
                        value: `K${totalEarnings.toLocaleString()}`,
                        sub: 'from completed bookings',
                      },
                      {
                        label: 'Platform Fee (14%)',
                        value: `-K${commission.toLocaleString()}`,
                        sub: 'deducted automatically',
                      },
                      {
                        label: 'Net Payout',
                        value: `K${netPayout.toLocaleString()}`,
                        sub: 'yours to keep',
                        green: true,
                      },
                      {
                        label: 'Avg per Booking',
                        value: `K${avgBookingValue.toLocaleString()}`,
                        sub: `${completedBookings.length} completed`,
                      },
                    ].map(s => (
                      <div
                        key={s.label}
                        className={`rounded-2xl border p-5 ${s.green ? 'bg-agri-green border-agri-green' : 'bg-white border-agri-card-border'}`}
                      >
                        <p
                          className={`text-[11px] font-semibold uppercase tracking-wide mb-1 ${s.green ? 'text-white/70' : 'text-agri-text-muted'}`}
                        >
                          {s.label}
                        </p>
                        <p
                          className={`font-sora font-extrabold text-[22px] leading-tight ${s.green ? 'text-white' : 'text-agri-text-primary'}`}
                        >
                          {s.value}
                        </p>
                        <p
                          className={`text-[11px] mt-1 ${s.green ? 'text-white/70' : 'text-agri-text-muted'}`}
                        >
                          {s.sub}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Monthly chart */}
                    <div className="bg-white rounded-2xl border border-agri-card-border p-6">
                      <h3 className="font-sora font-bold text-[15px] text-agri-text-primary mb-5">
                        Monthly Earnings
                      </h3>
                      {monthEntries.length === 0 ? (
                        <div className="py-8 text-center text-[13px] text-agri-text-muted">
                          No completed bookings yet
                        </div>
                      ) : (
                        <div className="flex items-end gap-2 h-[140px]">
                          {monthEntries.map(([month, val]) => (
                            <div key={month} className="flex-1 flex flex-col items-center gap-1">
                              <span className="text-[10px] font-semibold text-agri-green">
                                K{(val / 1000).toFixed(1)}k
                              </span>
                              <div
                                className="w-full bg-agri-soft-green rounded-t-lg transition-all"
                                style={{ height: `${Math.max(8, (val / maxMonth) * 100)}px` }}
                              />
                              <span className="text-[10px] text-agri-text-muted">{month}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Booking stats + payout */}
                    <div className="space-y-4">
                      <div className="bg-white rounded-2xl border border-agri-card-border p-5">
                        <h3 className="font-sora font-bold text-[14px] text-agri-text-primary mb-3">
                          Booking Stats
                        </h3>
                        <div className="space-y-2">
                          {[
                            ['Total Bookings', bookings.length],
                            ['Completed', completedBookings.length],
                            [
                              'Active / Confirmed',
                              bookings.filter(
                                b => b.status === 'active' || b.status === 'confirmed'
                              ).length,
                            ],
                            ['Pending', bookings.filter(b => b.status === 'pending').length],
                            ['Cancelled', bookings.filter(b => b.status === 'cancelled').length],
                          ].map(([label, val]) => (
                            <div
                              key={label as string}
                              className="flex justify-between py-2 border-b border-agri-card-border last:border-0"
                            >
                              <span className="text-[13px] text-agri-text-secondary">{label}</span>
                              <span className="text-[13px] font-bold text-agri-text-primary">
                                {val}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <button className="w-full bg-agri-green hover:bg-[#245234] text-white font-semibold py-3 rounded-xl transition-colors text-[14px]">
                        Request Payout
                      </button>
                    </div>
                  </div>

                  {/* Earnings history */}
                  {completedBookings.length > 0 && (
                    <div className="bg-white rounded-2xl border border-agri-card-border overflow-hidden">
                      <div className="px-6 py-4 border-b border-agri-card-border">
                        <h3 className="font-sora font-bold text-[15px] text-agri-text-primary">
                          Earnings History
                        </h3>
                      </div>
                      <table className="w-full">
                        <thead className="bg-agri-canvas">
                          <tr>
                            {['Equipment', 'Renter', 'Date', 'Gross', 'Net (86%)'].map(h => (
                              <th
                                key={h}
                                className="text-left px-5 py-3 text-[11px] font-semibold text-agri-text-muted uppercase tracking-wide"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {completedBookings.map(b => (
                            <tr
                              key={b.id}
                              className="border-t border-agri-card-border hover:bg-agri-canvas/50 transition-colors"
                            >
                              <td className="px-5 py-3 text-[13px] font-medium text-agri-text-primary">
                                {b.equipmentName}
                              </td>
                              <td className="px-5 py-3 text-[13px] text-agri-text-secondary">
                                {b.renterName}
                              </td>
                              <td className="px-5 py-3 text-[13px] text-agri-text-secondary">
                                {formatDate(b.createdAt)}
                              </td>
                              <td className="px-5 py-3 text-[13px] font-semibold text-agri-text-primary">
                                K{b.totalAmount.toLocaleString()}
                              </td>
                              <td className="px-5 py-3 text-[13px] font-semibold text-agri-green">
                                K{Math.round(b.totalAmount * 0.86).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )
            })()}
        </div>
      </main>

      {declineTarget && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => !declining && setDeclineTarget(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[340px] p-6 flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#DC2626"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <p className="font-sora font-bold text-[16px] text-agri-text-primary">
              Decline booking?
            </p>
            <p className="text-agri-text-secondary text-[13px] text-center leading-relaxed">
              Decline{' '}
              <span className="font-semibold text-agri-text-primary">
                {declineTarget.equipmentName}
              </span>{' '}
              booking from{' '}
              <span className="font-semibold text-agri-text-primary">
                {declineTarget.renterName}
              </span>
              ?
            </p>
            <div className="flex gap-3 w-full mt-1">
              <button
                onClick={() => setDeclineTarget(null)}
                disabled={declining}
                className="flex-1 py-2.5 rounded-xl border border-agri-card-border text-[13px] font-semibold text-agri-text-secondary hover:bg-agri-canvas transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeclineConfirm}
                disabled={declining}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {declining && (
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="white"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="white"
                      d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8z"
                    />
                  </svg>
                )}
                {declining ? 'Declining…' : 'Yes, decline'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
