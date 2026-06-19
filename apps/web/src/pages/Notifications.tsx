import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  subscribeNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../services/notificationService'
import type { NotificationDoc } from '../lib/types'

type NotifType = NotificationDoc['type']
type Filter = 'all' | NotifType

const TYPE_CONFIG: Record<NotifType, { bg: string; text: string; icon: JSX.Element }> = {
  booking_request: {
    bg: 'bg-agri-soft-green',
    text: 'text-agri-green',
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
  booking_confirmed: {
    bg: 'bg-agri-soft-green',
    text: 'text-agri-green',
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 6L9 17l-5-5" />
      </svg>
    ),
  },
  booking_declined: {
    bg: 'bg-red-50',
    text: 'text-red-500',
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M18 6L6 18M6 6l12 12" />
      </svg>
    ),
  },
  booking_completed: {
    bg: 'bg-blue-50',
    text: 'text-blue-600',
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
  },
  message: {
    bg: 'bg-blue-50',
    text: 'text-blue-600',
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      </svg>
    ),
  },
  system: {
    bg: 'bg-gray-100',
    text: 'text-gray-500',
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    ),
  },
}

const FILTER_LABELS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'booking_request', label: 'Requests' },
  { key: 'booking_confirmed', label: 'Confirmed' },
  { key: 'booking_declined', label: 'Declined' },
  { key: 'message', label: 'Messages' },
  { key: 'system', label: 'System' },
]

function timeAgo(ts: { toDate?: () => Date } | null | undefined): string {
  if (!ts || typeof ts.toDate !== 'function') return ''
  const diff = Date.now() - ts.toDate().getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return ts.toDate().toLocaleDateString('en-ZM', { day: 'numeric', month: 'short' })
}

export function Notifications() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [items, setItems] = useState<NotificationDoc[]>([])
  const [filter, setFilter] = useState<Filter>('all')
  const [markingAll, setMarkingAll] = useState(false)

  useEffect(() => {
    if (!user) return
    return subscribeNotifications(user.uid, setItems)
  }, [user])

  const unreadCount = items.filter(n => !n.read).length
  const filtered = filter === 'all' ? items : items.filter(n => n.type === filter)

  async function handleMarkAll() {
    if (!user) return
    setMarkingAll(true)
    try {
      await markAllNotificationsRead(user.uid)
    } finally {
      setMarkingAll(false)
    }
  }

  async function handleClick(notif: NotificationDoc) {
    if (!notif.read) await markNotificationRead(notif.id)
    if (notif.link) navigate(notif.link)
  }

  return (
    <div className="min-h-screen bg-agri-canvas py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-agri-text-muted hover:text-agri-green text-[13px] font-medium transition-colors mb-5"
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
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-sora font-bold text-[22px] text-agri-text-primary">
              Notifications
            </h1>
            {unreadCount > 0 && (
              <p className="text-[13px] text-agri-text-muted mt-0.5">{unreadCount} unread</p>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAll}
              disabled={markingAll}
              className="text-[13px] text-agri-green font-semibold hover:underline disabled:opacity-50"
            >
              {markingAll ? 'Marking…' : 'Mark all as read'}
            </button>
          )}
        </div>

        <div className="flex gap-2 mb-5 flex-wrap">
          {FILTER_LABELS.map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-full text-[13px] font-semibold border transition-colors ${filter === f.key ? 'bg-agri-green text-white border-agri-green' : 'bg-white text-agri-text-secondary border-agri-card-border hover:border-agri-green hover:text-agri-green'}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-agri-card-border px-6 py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-agri-canvas border-2 border-dashed border-agri-card-border flex items-center justify-center mx-auto mb-3">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#9CA3AF"
                strokeWidth="1.5"
              >
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
              </svg>
            </div>
            <p className="font-semibold text-agri-text-primary text-[14px]">No notifications</p>
            <p className="text-[12px] text-agri-text-muted mt-1">You're all caught up!</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-agri-card-border overflow-hidden divide-y divide-agri-card-border">
            {filtered.map(notif => {
              const cfg = TYPE_CONFIG[notif.type]
              return (
                <div
                  key={notif.id}
                  onClick={() => handleClick(notif)}
                  className={`flex gap-4 px-5 py-4 cursor-pointer transition-colors ${notif.read ? 'hover:bg-agri-canvas/50' : 'bg-agri-soft-green/10 hover:bg-agri-soft-green/20'}`}
                >
                  <div
                    className={`w-10 h-10 rounded-full ${cfg.bg} ${cfg.text} flex items-center justify-center shrink-0`}
                  >
                    {cfg.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`text-[14px] font-semibold ${notif.read ? 'text-agri-text-primary' : 'text-agri-green'}`}
                      >
                        {notif.title}
                      </p>
                      <span className="text-[11px] text-agri-text-muted shrink-0">
                        {timeAgo(notif.createdAt as Parameters<typeof timeAgo>[0])}
                      </span>
                    </div>
                    <p className="text-[13px] text-agri-text-secondary mt-0.5 leading-snug">
                      {notif.body}
                    </p>
                  </div>
                  {!notif.read && (
                    <div className="w-2 h-2 rounded-full bg-agri-green shrink-0 mt-2" />
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
