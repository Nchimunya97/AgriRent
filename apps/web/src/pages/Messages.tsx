import { useState } from 'react'
import { Link } from 'react-router-dom'

const CONVERSATIONS = [
  {
    id: '1',
    name: 'Gurpreet Singh',
    initials: 'GS',
    color: '#2D5C40',
    equipment: 'Mahindra 575 DI',
    preview: 'What time can I pick up tomorrow?',
    time: '2m ago',
    unread: true,
  },
  {
    id: '2',
    name: 'Harjinder Kaur',
    initials: 'HK',
    color: '#D4810A',
    equipment: 'CLAAS Lexion 750',
    preview: 'Payment confirmed, booking BK-4601',
    time: '1h ago',
    unread: false,
  },
  {
    id: '3',
    name: 'Balvinder Sharma',
    initials: 'BS',
    color: '#4A5FDB',
    equipment: 'VST Shakti 130D',
    preview: 'Equipment is ready for pickup',
    time: 'Yesterday',
    unread: false,
  },
]

const MESSAGES_MAP: Record<string, { text: string; mine: boolean; time: string }[]> = {
  '1': [
    { text: 'Hi, I have booked your Mahindra 575 for Jun 14.', mine: true, time: '10:30 AM' },
    {
      text: 'Great! The tractor will be ready by 8 AM. Please bring the booking confirmation.',
      mine: false,
      time: '10:35 AM',
    },
    { text: 'What time can I pick up tomorrow?', mine: true, time: '10:40 AM' },
  ],
  '2': [{ text: 'Payment confirmed, booking BK-4601', mine: false, time: 'Yesterday' }],
  '3': [{ text: 'Equipment is ready for pickup', mine: false, time: 'Yesterday' }],
}

export function Messages() {
  const [active, setActive] = useState('1')
  const [text, setText] = useState('')
  const conv = CONVERSATIONS.find(c => c.id === active)!
  const messages = MESSAGES_MAP[active] || []

  return (
    <div className="h-screen flex flex-col">
      <header className="h-16 bg-white border-b border-agri-card-border flex items-center px-6 gap-4 shrink-0">
        <Link to="/" className="flex items-center gap-2 no-underline">
          <div className="w-7 h-7 rounded-lg bg-agri-green flex items-center justify-center">
            <span className="text-white font-sora font-bold text-xs">AR</span>
          </div>
          <span className="font-sora font-bold text-agri-text-primary">AgriRent</span>
        </Link>
        <h1 className="font-sora font-bold text-[18px] text-agri-text-primary">Messages</h1>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-[320px] shrink-0 border-r border-agri-card-border flex flex-col">
          <div className="p-4 border-b border-agri-card-border">
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 text-agri-text-muted"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <input
                placeholder="Search conversations"
                className="w-full pl-9 pr-3 py-2 border border-agri-muted-border rounded-xl bg-agri-canvas text-[13px] focus:border-agri-green focus:outline-none"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {CONVERSATIONS.map(c => (
              <button
                key={c.id}
                onClick={() => setActive(c.id)}
                className={`w-full flex items-start gap-3 px-4 py-4 border-b border-agri-card-border text-left transition-colors ${active === c.id ? 'bg-[#F0F9F4] border-l-2 border-l-agri-green' : 'hover:bg-agri-canvas'}`}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-[14px] shrink-0"
                  style={{ background: c.color }}
                >
                  {c.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-[13px] text-agri-text-primary">
                      {c.name}
                    </span>
                    <span className="text-[11px] text-agri-text-muted shrink-0">{c.time}</span>
                  </div>
                  <p className="text-[11px] text-agri-text-muted truncate">{c.equipment}</p>
                  <p className="text-[12px] text-agri-text-secondary truncate">{c.preview}</p>
                </div>
                {c.unread && <span className="w-2 h-2 rounded-full bg-agri-green shrink-0 mt-2" />}
              </button>
            ))}
          </div>
        </div>

        {/* Chat area */}
        <div className="flex-1 flex flex-col bg-agri-canvas">
          <div className="bg-white border-b border-agri-card-border px-6 py-3.5 flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-[13px]"
              style={{ background: CONVERSATIONS.find(c => c.id === active)?.color }}
            >
              {conv.initials}
            </div>
            <div className="flex-1">
              <p className="font-sora font-bold text-[14px] text-agri-text-primary">{conv.name}</p>
              <p className="text-[11px] text-agri-text-muted">Online · {conv.equipment}</p>
            </div>
            <Link
              to="/bookings"
              className="text-agri-green text-[13px] font-semibold border border-agri-green/30 px-3 py-1.5 rounded-xl hover:bg-agri-soft-green transition-colors no-underline"
            >
              View Booking
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.mine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[70%] px-4 py-2.5 ${
                    msg.mine
                      ? 'bg-agri-green text-white rounded-[14px_14px_4px_14px]'
                      : 'bg-white border border-agri-card-border text-agri-text-primary rounded-[14px_14px_14px_4px]'
                  }`}
                >
                  <p className="text-[14px]">{msg.text}</p>
                  <p
                    className={`text-[11px] mt-1 ${msg.mine ? 'text-white/60' : 'text-agri-text-muted'}`}
                  >
                    {msg.time}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border-t border-agri-card-border px-4 py-3 flex gap-3">
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && text && setText('')}
              placeholder="Type a message…"
              className="flex-1 px-4 py-2.5 border border-agri-muted-border rounded-xl bg-agri-canvas text-[14px] placeholder-agri-text-muted focus:border-agri-green focus:outline-none transition-colors"
            />
            <button
              onClick={() => text && setText('')}
              className="w-10 h-10 rounded-full bg-agri-green hover:bg-[#245234] flex items-center justify-center transition-colors"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2.5"
              >
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
