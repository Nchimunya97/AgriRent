import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function getInitials(name: string | null): string {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  return parts
    .slice(0, 2)
    .map(p => p[0])
    .join('')
    .toUpperCase()
}

function AvatarImage({
  name,
  photoURL,
  size,
}: {
  name: string | null
  photoURL: string | null
  size: 'sm' | 'lg'
}) {
  const cls =
    size === 'lg'
      ? 'w-16 h-16 text-[22px] font-sora font-bold'
      : 'w-9 h-9 text-[13px] font-semibold'
  return (
    <div
      className={`${cls} rounded-full bg-agri-green flex items-center justify-center text-white overflow-hidden shrink-0`}
    >
      {photoURL ? (
        <img src={photoURL} alt={name ?? ''} className="w-full h-full object-cover" />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  )
}

export function NotificationBell({ variant = 'light' }: { variant?: 'light' | 'dark' }) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  const profileIncomplete = !!user && (!user.name || !user.province)
  const hasAlert = profileIncomplete

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const iconCls =
    variant === 'dark'
      ? 'relative p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-colors focus:outline-none'
      : 'relative p-2 rounded-xl text-agri-text-muted hover:text-agri-green hover:bg-agri-soft-green/30 transition-colors focus:outline-none'

  return (
    <div className="relative" ref={wrapRef}>
      <button onClick={() => setOpen(o => !o)} className={iconCls} title="Notifications">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {hasAlert && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-agri-card-border rounded-2xl shadow-2xl z-[60] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-agri-card-border">
            <p className="font-sora font-bold text-agri-text-primary text-[14px]">Notifications</p>
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="text-[12px] text-agri-green font-semibold no-underline hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="max-h-72 overflow-y-auto">
            {profileIncomplete && (
              <Link
                to="/profile"
                onClick={() => setOpen(false)}
                className="flex items-start gap-3 px-4 py-3.5 bg-amber-50 border-b border-amber-100 hover:bg-amber-100/60 transition-colors no-underline"
              >
                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0 mt-0.5">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#D4810A"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-agri-text-primary">
                    Complete your profile
                  </p>
                  <p className="text-[12px] text-agri-text-muted mt-0.5">
                    Add your name and province so equipment owners can find you.
                  </p>
                </div>
              </Link>
            )}

            {!profileIncomplete && (
              <div className="flex flex-col items-center justify-center py-10 text-agri-text-muted">
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mb-2 opacity-30"
                >
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                <p className="text-[13px]">No new notifications</p>
              </div>
            )}
          </div>

          <div className="border-t border-agri-card-border px-4 py-2.5">
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="text-[13px] text-agri-green font-semibold no-underline hover:underline flex items-center gap-1.5"
            >
              See all notifications
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

export function UserAvatarMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  function handleSignOutClick() {
    setOpen(false)
    setShowSignOutConfirm(true)
  }

  async function handleSignOutConfirm() {
    setSigningOut(true)
    await logout()
    navigate('/')
  }

  // Rendered outside the !user guard so the modal + spinner survive the auth state change during logout
  const signOutModal = showSignOutConfirm ? (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={() => !signingOut && setShowSignOutConfirm(false)}
      />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[320px] p-6 flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#DC2626"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </div>
        <div className="text-center">
          <p className="font-sora font-bold text-agri-text-primary text-[16px]">Sign out?</p>
          <p className="text-agri-text-secondary text-[13px] mt-1">
            Are you sure you want to sign out of AgriRent?
          </p>
        </div>
        <div className="flex gap-3 w-full mt-1">
          <button
            onClick={() => setShowSignOutConfirm(false)}
            disabled={signingOut}
            className="flex-1 py-2.5 rounded-xl border border-agri-card-border text-[14px] font-semibold text-agri-text-secondary hover:bg-agri-canvas transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSignOutConfirm}
            disabled={signingOut}
            className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[14px] font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {signingOut && (
              <svg className="animate-spin w-4 h-4 text-white" viewBox="0 0 24 24" fill="none">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                />
              </svg>
            )}
            {signingOut ? 'Signing out…' : 'Yes, sign out'}
          </button>
        </div>
      </div>
    </div>
  ) : null

  if (!user) {
    return (
      <>
        {signOutModal}
        <Link
          to="/signin"
          className="text-[13px] font-semibold text-agri-green no-underline hover:underline"
        >
          Sign In
        </Link>
      </>
    )
  }

  return (
    <div className="relative" ref={wrapRef}>
      <button
        onClick={() => setOpen(o => !o)}
        title={user.name ?? 'Account'}
        className="w-9 h-9 rounded-full bg-agri-green hover:bg-[#245234] transition-colors flex items-center justify-center text-white font-sora font-semibold text-[13px] overflow-hidden focus:outline-none focus:ring-2 focus:ring-agri-green/40"
      >
        {user.photoURL ? (
          <img src={user.photoURL} alt={user.name ?? ''} className="w-full h-full object-cover" />
        ) : (
          <span>{getInitials(user.name)}</span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-72 bg-white border border-agri-card-border rounded-2xl shadow-2xl z-[60] overflow-hidden">
          {/* Identity header */}
          <div className="flex flex-col items-center px-5 pt-5 pb-4 bg-agri-canvas/60 border-b border-agri-card-border">
            <div className="w-16 h-16 rounded-full bg-agri-green flex items-center justify-center text-white font-sora font-bold text-[22px] overflow-hidden mb-2.5 ring-4 ring-white shadow-md">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.name ?? ''}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{getInitials(user.name)}</span>
              )}
            </div>
            <p className="font-sora font-bold text-agri-text-primary text-[15px] leading-tight text-center">
              {user.name || 'AgriRent User'}
            </p>
            <p className="text-agri-text-muted text-[12px] mt-0.5 text-center">
              {user.email || user.phone || '—'}
            </p>
          </div>

          {/* Nav links */}
          <div className="py-1">
            <Link
              to="/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-[14px] text-agri-text-primary hover:bg-agri-canvas no-underline transition-colors"
            >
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
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              Manage Profile
            </Link>
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-[14px] text-agri-text-primary hover:bg-agri-canvas no-underline transition-colors"
            >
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
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              Notifications
            </Link>
            {(user.role === 'owner' || user.role === 'both') && (
              <Link
                to="/owner/dashboard"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-[14px] text-agri-text-primary hover:bg-agri-canvas no-underline transition-colors"
              >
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
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
                Owner Dashboard
              </Link>
            )}
          </div>

          <div className="border-t border-agri-card-border py-1">
            <button
              onClick={handleSignOutClick}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-[14px] text-red-600 hover:bg-red-50 transition-colors"
            >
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
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Sign Out
            </button>
          </div>
        </div>
      )}

      {signOutModal}
    </div>
  )
}

export { AvatarImage }
