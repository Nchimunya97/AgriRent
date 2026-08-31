import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  subscribeConversations,
  subscribeMessages,
  sendMessage,
  markConversationRead,
} from '../services/messageService'
import type { ConversationDoc, MessageDoc } from '../lib/types'
import { Timestamp } from 'firebase/firestore'

function timeAgo(ts: Timestamp | null): string {
  if (!ts) return ''
  const ms = Date.now() - ts.toMillis()
  if (ms < 60_000) return 'Just now'
  if (ms < 3_600_000) return `${Math.floor(ms / 60_000)}m`
  if (ms < 86_400_000) return `${Math.floor(ms / 3_600_000)}h`
  return ts.toDate().toLocaleDateString('en-ZM', { day: 'numeric', month: 'short' })
}

function initials(name: string): string {
  return name
    .split(' ')
    .map(p => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

const AVATAR_COLORS = ['#2D5C40', '#8B5A10', '#1A3A5C', '#5C2D40', '#2D4A5C', '#5C4A2D']
function avatarColor(id: string): string {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0
  return AVATAR_COLORS[h % AVATAR_COLORS.length]
}

export function Messages() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const [conversations, setConversations] = useState<ConversationDoc[]>([])
  const [activeId, setActiveId] = useState<string | null>(() => searchParams.get('conv'))
  const [messages, setMessages] = useState<MessageDoc[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const activeConv = conversations.find(c => c.id === activeId) ?? null

  useEffect(() => {
    if (!user) return
    const unsub = subscribeConversations(user.uid, setConversations)
    return unsub
  }, [user])

  useEffect(() => {
    if (!activeId) {
      setMessages([])
      return
    }
    const unsub = subscribeMessages(activeId, setMessages)
    return unsub
  }, [activeId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (activeId && user) markConversationRead(activeId, user.uid).catch(() => null)
  }, [activeId, user, messages.length])

  async function handleSend() {
    if (!input.trim() || !activeId || !user || sending) return
    const text = input.trim()
    setInput('')
    setSending(true)
    try {
      await sendMessage(activeId, user.uid, user.name ?? 'User', text)
    } finally {
      setSending(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-agri-canvas flex items-center justify-center">
        <p className="text-agri-text-secondary">Please sign in to view messages.</p>
      </div>
    )
  }

  const otherName = (conv: ConversationDoc): string => {
    const otherId = conv.participants.find(p => p !== user.uid) ?? ''
    return conv.participantNames?.[otherId] ?? 'User'
  }

  return (
    <div className="h-screen flex bg-agri-canvas">
      <div className="w-[320px] shrink-0 bg-white border-r border-agri-card-border flex flex-col">
        <div className="px-5 py-4 border-b border-agri-card-border">
          <div className="flex items-center gap-3 mb-1">
            <button
              onClick={() => navigate(-1)}
              className="p-1 -ml-1 text-agri-text-muted hover:text-agri-green transition-colors"
              title="Back"
            >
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
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="font-sora font-bold text-[18px] text-agri-text-primary">Messages</h1>
          </div>
          {conversations.length > 0 && (
            <p className="text-[12px] text-agri-text-muted">
              {conversations.length} conversation{conversations.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <div className="w-12 h-12 rounded-full bg-agri-canvas border-2 border-dashed border-agri-card-border flex items-center justify-center mx-auto mb-3">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#9CA3AF"
                  strokeWidth="1.5"
                >
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                </svg>
              </div>
              <p className="text-[13px] font-medium text-agri-text-secondary">
                No conversations yet
              </p>
              <p className="text-[12px] text-agri-text-muted mt-1">
                Message an equipment owner to start chatting
              </p>
            </div>
          ) : (
            conversations.map(conv => {
              const name = otherName(conv)
              const unread = conv.unreadCount?.[user.uid] ?? 0
              const isActive = conv.id === activeId
              return (
                <button
                  key={conv.id}
                  onClick={() => setActiveId(conv.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors border-b border-agri-card-border/50 ${isActive ? 'bg-agri-soft-green/30 border-l-2 border-l-agri-green' : 'hover:bg-agri-canvas'}`}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white text-[13px] font-bold shrink-0"
                    style={{ background: avatarColor(conv.id) }}
                  >
                    {initials(name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[14px] font-semibold truncate ${isActive ? 'text-agri-green' : 'text-agri-text-primary'}`}
                      >
                        {name}
                      </span>
                      <span className="text-[11px] text-agri-text-muted shrink-0 ml-2">
                        {timeAgo(conv.lastMessageAt)}
                      </span>
                    </div>
                    {conv.equipmentName && (
                      <p className="text-[11px] text-agri-green/80 font-medium truncate">
                        {conv.equipmentName}
                      </p>
                    )}
                    <p className="text-[12px] text-agri-text-muted truncate mt-0.5">
                      {conv.lastMessage || 'Start a conversation'}
                    </p>
                  </div>
                  {unread > 0 && (
                    <span className="w-5 h-5 rounded-full bg-agri-green text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                      {unread}
                    </span>
                  )}
                </button>
              )
            })
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        {!activeConv ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-agri-soft-green flex items-center justify-center mx-auto mb-4">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#2D5C40"
                  strokeWidth="1.5"
                >
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                </svg>
              </div>
              <p className="font-sora font-semibold text-agri-text-primary">
                Select a conversation
              </p>
              <p className="text-[13px] text-agri-text-muted mt-1">
                Choose a conversation from the left to start chatting
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-white border-b border-agri-card-border px-6 py-4 flex items-center gap-4">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white text-[13px] font-bold"
                style={{ background: avatarColor(activeConv.id) }}
              >
                {initials(otherName(activeConv))}
              </div>
              <div>
                <p className="font-sora font-bold text-[15px] text-agri-text-primary">
                  {otherName(activeConv)}
                </p>
                {activeConv.equipmentName && (
                  <p className="text-[12px] text-agri-green/80 font-medium">
                    {activeConv.equipmentName}
                  </p>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {messages.map(msg => {
                const isMe = msg.senderId === user.uid
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[70%] ${isMe ? 'bg-agri-green text-white' : 'bg-white border border-agri-card-border text-agri-text-primary'} rounded-2xl px-4 py-2.5`}
                    >
                      {!isMe && (
                        <p className="text-[11px] font-semibold text-agri-green/80 mb-1">
                          {msg.senderName}
                        </p>
                      )}
                      <p className="text-[14px] leading-relaxed">{msg.text}</p>
                      <p
                        className={`text-[10px] mt-1 ${isMe ? 'text-white/60' : 'text-agri-text-muted'}`}
                      >
                        {timeAgo(msg.createdAt)}
                      </p>
                    </div>
                  </div>
                )
              })}
              {messages.length === 0 && (
                <div className="text-center py-8 text-agri-text-muted text-[13px]">
                  Send the first message to start the conversation
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <div className="bg-white border-t border-agri-card-border px-4 py-3 flex items-end gap-3">
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message…"
                rows={1}
                className="flex-1 px-4 py-2.5 border border-agri-muted-border rounded-xl bg-agri-canvas text-[14px] text-agri-text-primary placeholder-agri-text-muted focus:border-agri-green focus:outline-none resize-none transition-colors"
                style={{ minHeight: '42px', maxHeight: '120px' }}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || sending}
                className="w-10 h-10 bg-agri-green hover:bg-[#245234] disabled:opacity-40 text-white rounded-xl flex items-center justify-center transition-colors shrink-0"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
