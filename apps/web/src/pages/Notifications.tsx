import { useState } from 'react'
import { Link } from 'react-router-dom'

const NOTIFICATIONS = [
  {
    id: '1',
    type: 'booking',
    label: 'BK',
    title: 'Booking Confirmed',
    body: 'Your booking BK-4921 for Mahindra 575 DI has been confirmed.',
    time: '2 min ago',
    unread: true,
    group: 'Today',
  },
  {
    id: '2',
    type: 'payment',
    label: 'PAY',
    title: 'Payment Received',
    body: '₹6,000 escrow payment confirmed for booking BK-4921.',
    time: '10 min ago',
    unread: true,
    group: 'Today',
  },
  {
    id: '3',
    type: 'gps',
    label: 'GPS',
    title: 'Equipment Moving',
    body: 'Your rented Mahindra 575 DI has started moving.',
    time: '2 hours ago',
    unread: false,
    group: 'Today',
  },
  {
    id: '4',
    type: 'booking',
    label: 'BK',
    title: 'New Booking Request',
    body: 'Sukhjeet Kaur wants to rent your Fieldking Rotavator (Jun 20–22).',
    time: 'Yesterday 3:42 PM',
    unread: false,
    group: 'Yesterday',
  },
  {
    id: '5',
    type: 'review',
    label: 'REV',
    title: 'New Review',
    body: 'Ranjit Kumar left a 5★ review for Honda WB20 Pump.',
    time: 'Yesterday 11:20 AM',
    unread: false,
    group: 'Yesterday',
  },
]

const TYPE_BG: Record<string, string> = {
  booking: '#E8F3EC',
  payment: '#FEF3CD',
  gps: '#EEF0FF',
  review: '#F5F2EB',
  info: '#F5F2EB',
}
const TYPE_COLOR: Record<string, string> = {
  booking: '#2D5C40',
  payment: '#D4810A',
  gps: '#4A5FDB',
  review: '#5C6B62',
  info: '#5C6B62',
}

export function Notifications() {
  const [notifications, setNotifications] = useState(NOTIFICATIONS)

  function markAllRead() {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })))
  }

  const grouped = ['Today', 'Yesterday', 'Earlier']
    .map(g => ({
      group: g,
      items: notifications.filter(n => n.group === g),
    }))
    .filter(g => g.items.length > 0)

  return (
    <div className="min-h-screen bg-agri-canvas">
      <header className="h-16 bg-white border-b border-agri-card-border flex items-center px-6 gap-4">
        <Link to="/" className="flex items-center gap-2 no-underline">
          <div className="w-7 h-7 rounded-lg bg-agri-green flex items-center justify-center">
            <span className="text-white font-sora font-bold text-xs">AR</span>
          </div>
          <span className="font-sora font-bold text-agri-text-primary">AgriRent</span>
        </Link>
      </header>

      <div className="max-w-[660px] mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-sora font-bold text-[24px] text-agri-text-primary">Notifications</h1>
          <button
            onClick={markAllRead}
            className="text-[13px] font-semibold text-agri-green hover:underline"
          >
            Mark all read
          </button>
        </div>

        {grouped.map(({ group, items }) => (
          <div key={group} className="mb-6">
            <h3 className="text-[12px] font-semibold text-agri-text-muted uppercase tracking-wide mb-3">
              {group}
            </h3>
            <div className="space-y-2">
              {items.map(n => (
                <div
                  key={n.id}
                  className={`flex items-start gap-3 p-4 rounded-xl border transition-colors ${n.unread ? 'bg-white border-agri-card-border' : 'bg-[#F9F7F3] border-transparent'}`}
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-[10px] font-bold shrink-0"
                    style={{ background: TYPE_BG[n.type], color: TYPE_COLOR[n.type] }}
                  >
                    {n.label}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-agri-text-primary">{n.title}</p>
                    <p className="text-[13px] text-agri-text-secondary mt-0.5">{n.body}</p>
                    <p className="text-[11px] text-agri-text-muted mt-1">{n.time}</p>
                  </div>
                  {n.unread && (
                    <span className="w-2 h-2 rounded-full bg-agri-green shrink-0 mt-1.5" />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
