import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { subscribeRenterBookings } from '../services/bookingService'
import { submitReview, getReviewByBooking } from '../services/reviewService'
import type { BookingDoc } from '../lib/types'

type Filter = 'All' | 'active' | 'pending' | 'completed'

const STATUS_STYLES: Record<string, string> = {
  active: 'bg-[rgba(34,165,93,0.15)] text-agri-success',
  pending: 'bg-agri-warning text-agri-amber',
  confirmed: 'bg-agri-warning text-agri-amber',
  completed: 'bg-[#F0F0EE] text-agri-text-muted',
  cancelled: 'bg-[#FEE2E2] text-red-600',
}

const GRADIENTS = [
  'linear-gradient(135deg, #122A1C, #2D6B45)',
  'linear-gradient(135deg, #3D2800, #8B5A10)',
  'linear-gradient(135deg, #152035, #2D4A7C)',
  'linear-gradient(135deg, #1A2E1A, #3D6B3D)',
]

export function MyBookings() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [filter, setFilter] = useState<Filter>('All')
  const [bookings, setBookings] = useState<BookingDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [reviewedIds, setReviewedIds] = useState<Set<string>>(new Set())
  const [reviewTarget, setReviewTarget] = useState<BookingDoc | null>(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)
  const [hoverRating, setHoverRating] = useState(0)

  useEffect(() => {
    if (!user) return
    const unsub = subscribeRenterBookings(user.uid, data => {
      setBookings(data)
      setLoading(false)
      const completed = data.filter(b => b.status === 'completed')
      Promise.all(completed.map(b => getReviewByBooking(b.id))).then(results => {
        const ids = new Set<string>()
        results.forEach((r, i) => {
          if (r) ids.add(completed[i].id)
        })
        setReviewedIds(ids)
      })
    })
    return unsub
  }, [user])

  async function handleSubmitReview() {
    if (!reviewTarget || !user) return
    setSubmittingReview(true)
    try {
      await submitReview({
        equipmentId: reviewTarget.equipmentId,
        equipmentName: reviewTarget.equipmentName,
        bookingId: reviewTarget.id,
        reviewerId: user.uid,
        reviewerName: user.name || 'Farmer',
        ownerId: reviewTarget.ownerId,
        rating: reviewRating,
        comment: reviewComment.trim(),
      })
      setReviewedIds(prev => new Set(prev).add(reviewTarget.id))
      setReviewTarget(null)
      setReviewComment('')
      setReviewRating(5)
    } finally {
      setSubmittingReview(false)
    }
  }

  const filtered = filter === 'All' ? bookings : bookings.filter(b => b.status === filter)
  const totalSpent = bookings
    .filter(b => b.status === 'completed')
    .reduce((s, b) => s + b.totalAmount, 0)

  const counts = {
    All: bookings.length,
    active: bookings.filter(b => b.status === 'active').length,
    pending: bookings.filter(b => b.status === 'pending' || b.status === 'confirmed').length,
    completed: bookings.filter(b => b.status === 'completed').length,
  }

  function formatDate(ts: { toDate?: () => Date } | null | undefined): string {
    if (!ts || typeof ts.toDate !== 'function') return '—'
    return ts
      .toDate()
      .toLocaleDateString('en-ZM', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  return (
    <div className="min-h-screen bg-agri-canvas">
      <header className="h-16 sticky top-0 z-50 bg-white border-b border-agri-card-border flex items-center px-6 gap-4">
        <Link
          to="/search"
          className="flex items-center gap-2 text-agri-text-secondary hover:text-agri-text-primary transition-colors no-underline"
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
          <span className="text-[14px] font-medium">Search</span>
        </Link>
        <div className="flex-1 flex justify-center">
          <Link to="/" className="flex items-center gap-2 no-underline">
            <div className="w-7 h-7 rounded-lg bg-agri-green flex items-center justify-center">
              <span className="text-white font-sora font-bold text-xs">AR</span>
            </div>
            <span className="font-sora font-bold text-agri-text-primary">AgriRent</span>
          </Link>
        </div>
        <div className="flex items-center gap-3">
          {user && (
            <button
              onClick={() => navigate('/profile')}
              className="w-8 h-8 rounded-full bg-agri-green flex items-center justify-center text-white font-bold text-[13px]"
            >
              {(user.name || 'U')[0].toUpperCase()}
            </button>
          )}
        </div>
      </header>

      <div className="max-w-[920px] mx-auto px-6 py-8">
        <h1 className="font-sora font-bold text-[24px] text-agri-text-primary mb-6">My Bookings</h1>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
          <StatCard label="Total Bookings" value={counts.All.toString()} />
          <StatCard label="Active" value={counts.active.toString()} green />
          <StatCard label="Pending" value={counts.pending.toString()} amber />
          <StatCard label="Total Spent" value={`K${totalSpent.toLocaleString()}`} green />
        </div>

        <div className="flex gap-2 mb-5">
          {(['All', 'active', 'pending', 'completed'] as Filter[]).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-[13px] font-semibold transition-colors border capitalize ${
                filter === f
                  ? 'bg-agri-green text-white border-agri-green'
                  : 'bg-white text-agri-text-secondary border-agri-card-border hover:border-agri-green/40'
              }`}
            >
              {f} ({counts[f]})
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-agri-green border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((booking, i) => {
              const gradient = booking.equipmentGradient || GRADIENTS[i % GRADIENTS.length]
              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-2xl border border-agri-card-border overflow-hidden flex"
                >
                  <div className="w-[130px] shrink-0" style={{ background: gradient }} />
                  <div className="flex-1 p-5">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <h3 className="font-sora font-bold text-[15px] text-agri-text-primary">
                          {booking.equipmentName}
                        </h3>
                        <p className="text-[12px] text-agri-text-muted mt-0.5">
                          Owner: {booking.ownerName} · {booking.district}, {booking.province}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-sora font-bold text-[16px] text-agri-text-primary">
                          K{booking.totalAmount.toLocaleString()}
                        </p>
                        <p className="text-[11px] text-agri-text-muted">Total</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 mb-3">
                      <p className="text-[12px] text-agri-text-secondary">
                        {formatDate(booking.startDate)} – {formatDate(booking.endDate)}
                      </p>
                      <span className="text-agri-text-muted">·</span>
                      <p className="text-[12px] text-agri-text-secondary">
                        {booking.days} day{booking.days > 1 ? 's' : ''}
                      </p>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-badge capitalize ${STATUS_STYLES[booking.status] || STATUS_STYLES.completed}`}
                      >
                        {booking.status}
                      </span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <button
                        onClick={() => navigate(`/bookings/${booking.id}`)}
                        className="text-[13px] font-semibold text-agri-green bg-agri-soft-green/60 hover:bg-agri-soft-green border border-agri-green/20 px-4 py-1.5 rounded-xl transition-colors"
                      >
                        View Details
                      </button>
                      {booking.status === 'completed' &&
                        (reviewedIds.has(booking.id) ? (
                          <span className="text-[12px] font-medium text-agri-text-muted bg-agri-canvas border border-agri-card-border px-4 py-1.5 rounded-xl flex items-center gap-1">
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                            >
                              <path d="M20 6L9 17l-5-5" />
                            </svg>
                            Reviewed
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              setReviewTarget(booking)
                              setReviewRating(5)
                              setReviewComment('')
                            }}
                            className="text-[13px] font-semibold text-agri-amber bg-amber-50 border border-amber-200 hover:bg-amber-100 px-4 py-1.5 rounded-xl transition-colors flex items-center gap-1.5"
                          >
                            <svg width="13" height="13" viewBox="0 0 12 12" fill="#D4810A">
                              <path d="M6 1l1.4 2.9 3.1.4-2.3 2.2.6 3.1L6 8.1 3.2 9.6l.6-3.1L1.5 4.3l3.1-.4L6 1z" />
                            </svg>
                            Leave Review
                          </button>
                        ))}
                    </div>
                  </div>
                </div>
              )
            })}

            {filtered.length === 0 && (
              <div className="text-center py-20">
                <div className="text-[40px] mb-4">📋</div>
                <h3 className="font-sora font-bold text-[18px] text-agri-text-primary mb-2">
                  No {filter === 'All' ? '' : filter} bookings yet
                </h3>
                <p className="text-agri-text-secondary text-[14px] mb-4">
                  Find equipment to book your first rental
                </p>
                <button
                  onClick={() => navigate('/search')}
                  className="bg-agri-green text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-[#245234] transition-colors"
                >
                  Browse Equipment
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {reviewTarget && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => !submittingReview && setReviewTarget(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[380px] p-6 flex flex-col gap-4">
            <div>
              <p className="font-sora font-bold text-[16px] text-agri-text-primary">
                Leave a Review
              </p>
              <p className="text-[13px] text-agri-text-muted mt-0.5">
                {reviewTarget.equipmentName}
              </p>
            </div>
            <div className="flex items-center gap-1 justify-center py-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setReviewRating(star)}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <svg
                    width="32"
                    height="32"
                    viewBox="0 0 12 12"
                    fill={star <= (hoverRating || reviewRating) ? '#D4810A' : '#E5E0D5'}
                  >
                    <path d="M6 1l1.4 2.9 3.1.4-2.3 2.2.6 3.1L6 8.1 3.2 9.6l.6-3.1L1.5 4.3l3.1-.4L6 1z" />
                  </svg>
                </button>
              ))}
            </div>
            <p className="text-[13px] text-center text-agri-text-muted -mt-2">
              {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][reviewRating]}
            </p>
            <textarea
              value={reviewComment}
              onChange={e => setReviewComment(e.target.value)}
              placeholder="Share your experience (optional)"
              rows={3}
              className="w-full border border-agri-card-border rounded-xl px-4 py-3 text-[13px] text-agri-text-primary resize-none focus:outline-none focus:border-agri-green transition-colors"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setReviewTarget(null)}
                disabled={submittingReview}
                className="flex-1 py-2.5 rounded-xl border border-agri-card-border text-[13px] font-semibold text-agri-text-secondary hover:bg-agri-canvas transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitReview}
                disabled={submittingReview}
                className="flex-1 py-2.5 rounded-xl bg-agri-green hover:bg-[#245234] text-white text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {submittingReview && (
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
                {submittingReview ? 'Submitting…' : 'Submit Review'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({
  label,
  value,
  green,
  amber,
}: {
  label: string
  value: string
  green?: boolean
  amber?: boolean
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${green ? 'bg-agri-green border-agri-green' : amber ? 'bg-agri-warning border-amber-200' : 'bg-white border-agri-card-border'}`}
    >
      <p
        className={`text-[11px] font-semibold uppercase tracking-wide mb-1 ${green ? 'text-white/70' : amber ? 'text-agri-amber' : 'text-agri-text-muted'}`}
      >
        {label}
      </p>
      <p
        className={`font-sora font-extrabold text-[22px] leading-tight ${green ? 'text-white' : amber ? 'text-agri-amber' : 'text-agri-text-primary'}`}
      >
        {value}
      </p>
    </div>
  )
}
