import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

type NotifType = 'booking' | 'payment' | 'message' | 'system'

interface Notif {
  id: string
  type: NotifType
  title: string
  body: string
  time: string
  read: boolean
  link?: string
}

const NOTIFICATIONS: Notif[] = [
  {
    id: '1',
    type: 'booking',
    title: 'Booking Confirmed',
    body: 'Your booking for John Deere 5075E has been confirmed by the owner.',
    time: '2 hours ago',
    read: false,
    link: '/my-bookings',
  },
  {
    id: '2',
    type: 'payment',
    title: 'Payment Received',
    body: 'K1,300 has been deposited to your Airtel Money account for rental of Massey Ferguson 385.',
    time: '1 day ago',
    read: false,
    link: '/owner-dashboard',
  },
  {
    id: '3',
    type: 'message',
    title: 'New Message',
    body: 'Patrick Mwale sent you a message about Case IH Axial-Flow availability in Eastern Province.',
    time: '1 day ago',
    read: true,
    link: '/messages',
  },
  {
    id: '4',
    type: 'booking',
    title: 'Rental Completed',
    body: 'Your rental of Kubota M7-152 has ended. Please leave a review for the owner.',
    time: '3 days ago',
    read: true,
    link: '/my-bookings',
  },
  {
    id: '5',
    type: 'system',
    title: 'Surge Pricing Active',
    body: 'Harvest season demand is high in Lusaka and Copperbelt. Equipment rates may be up to 40% higher this week.',
    time: '4 days ago',
    read: true,
  },
  {
    id: '6',
    type: 'payment',
    title: 'Escrow Released',
    body: 'K2,800 from booking BK-0192 has been released from escrow and sent to your account.',
    time: '5 days ago',
    read: true,
    link: '/owner-dashboard',
  },
  {
    id: '7',
    type: 'booking',
    title: 'New Booking Request',
    body: 'Grace Phiri wants to rent your New Holland T8 for 4 days starting 20 Jun 2026.',
    time: '6 days ago',
    read: true,
    link: '/owner-dashboard',
  },
]

const TYPE_CONFIG: Record<NotifType, { bg: string; text: string; abbr: string }> = {
  booking: { bg: 'bg-agri-soft-green', text: 'text-agri-green', abbr: 'BK' },
  payment: { bg: 'bg-amber-50', text: 'text-agri-amber', abbr: 'K' },
  message: { bg: 'bg-blue-50', text: 'text-blue-600', abbr: 'MSG' },
  system: { bg: 'bg-gray-100', text: 'text-gray-500', abbr: 'SYS' },
}

type Filter = 'all' | NotifType

export function Notifications() {
  const navigate = useNavigate()
  const [items, setItems] = useState<Notif[]>(NOTIFICATIONS)
  const [filter, setFilter] = useState<Filter>('all')

  const unreadCount = items.filter(n => !n.read).length
  const filtered = filter === 'all' ? items : items.filter(n => n.type === filter)

  function markAll() {
    setItems(prev => prev.map(n => ({ ...n, read: true })))
  }

  function markRead(id: string) {
    setItems(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)))
  }

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'booking', label: 'Bookings' },
    { key: 'payment', label: 'Payments' },
    { key: 'message', label: 'Messages' },
    { key: 'system', label: 'System' },
  ]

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
              onClick={markAll}
              className="text-[13px] text-agri-green font-semibold hover:underline"
            >
              Mark all as read
            </button>
          )}
        </div>

        <div className="flex gap-2 mb-5 flex-wrap">
          {filters.map(f => (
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
              const Inner = (
                <div
                  key={notif.id}
                  onClick={() => markRead(notif.id)}
                  className={`flex gap-4 px-5 py-4 transition-colors cursor-pointer ${notif.read ? 'hover:bg-agri-canvas/50' : 'bg-agri-soft-green/10 hover:bg-agri-soft-green/20'}`}
                >
                  <div
                    className={`w-10 h-10 rounded-full ${cfg.bg} ${cfg.text} text-[11px] font-bold flex items-center justify-center shrink-0`}
                  >
                    {cfg.abbr}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`text-[14px] font-semibold ${notif.read ? 'text-agri-text-primary' : 'text-agri-green'}`}
                      >
                        {notif.title}
                      </p>
                      <span className="text-[11px] text-agri-text-muted shrink-0">
                        {notif.time}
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
              return notif.link ? (
                <Link key={notif.id} to={notif.link} className="block no-underline">
                  {Inner}
                </Link>
              ) : (
                <div key={notif.id}>{Inner}</div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
