import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { subscribeUnverifiedUsers, getAdminStats } from '../services/adminService'
import { updateUserDoc } from '../services/userService'
import type { AdminStats } from '../services/adminService'
import type { UserDoc } from '../lib/types'

type NavSection =
  | 'Dashboard'
  | 'Users'
  | 'Equipment'
  | 'Bookings'
  | 'Payments'
  | 'Settings'
  | 'Audit Logs'

const ROLE_BADGES: Record<string, string> = {
  owner: 'bg-agri-soft-green text-agri-green',
  both: 'bg-agri-soft-green text-agri-green',
  renter: 'bg-[#EEF0FF] text-[#4A5FDB]',
  admin: 'bg-agri-warning text-[#92600A]',
}

export function AdminPanel() {
  const [activeNav, setActiveNav] = useState<NavSection>('Dashboard')
  const [pending, setPending] = useState<UserDoc[]>([])
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [statsLoading, setStatsLoading] = useState(true)
  const [actingOn, setActingOn] = useState<string | null>(null)

  useEffect(() => {
    const unsub = subscribeUnverifiedUsers(setPending)
    return unsub
  }, [])

  useEffect(() => {
    getAdminStats()
      .then(setStats)
      .finally(() => setStatsLoading(false))
  }, [pending.length])

  async function handleVerify(uid: string, verified: boolean) {
    setActingOn(uid)
    try {
      await updateUserDoc(uid, { verified })
    } finally {
      setActingOn(null)
    }
  }

  const navSections = [
    {
      label: 'Main',
      items: ['Dashboard', 'Users', 'Equipment', 'Bookings', 'Payments'] as NavSection[],
    },
    { label: 'System', items: ['Settings', 'Audit Logs'] as NavSection[] },
  ]

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside
        className="w-[240px] shrink-0 flex flex-col sticky top-0 h-screen overflow-y-auto"
        style={{ background: '#0F2418' }}
      >
        <div className="p-6 border-b border-white/10">
          <Link to="/" className="flex items-center gap-2 no-underline">
            <div className="w-7 h-7 rounded-lg bg-agri-green flex items-center justify-center">
              <span className="text-white font-sora font-bold text-xs">AR</span>
            </div>
            <span className="font-sora font-bold text-white">AgriRent</span>
          </Link>
          <span className="inline-block mt-2 bg-agri-amber text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
            ADMIN
          </span>
        </div>
        <nav className="p-4 flex-1">
          {navSections.map(section => (
            <div key={section.label} className="mb-4">
              <p className="text-[10px] font-semibold text-white/30 uppercase tracking-wider px-3 mb-2">
                {section.label}
              </p>
              {section.items.map(item => (
                <button
                  key={item}
                  onClick={() => setActiveNav(item)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-[14px] font-medium mb-1 transition-colors ${activeNav === item ? 'bg-agri-green text-white' : 'text-white/60 hover:text-white hover:bg-white/10'}`}
                >
                  {item}
                </button>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main className="flex-1 bg-agri-canvas min-h-screen">
        <div className="bg-white border-b border-agri-card-border px-8 py-4">
          <h1 className="font-sora font-bold text-[20px] text-agri-text-primary">{activeNav}</h1>
        </div>
        <div className="p-8">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {(
              [
                ['Total Users', stats?.totalUsers, false],
                ['Equipment Listed', stats?.totalEquipment, false],
                ['Pending Verification', stats?.pendingVerification, true],
                ['Active Bookings', stats?.activeBookings, false],
                ['Pending Bookings', stats?.pendingBookings, false],
                [
                  'Revenue (Completed)',
                  stats ? `K${stats.completedRevenue.toLocaleString()}` : undefined,
                  false,
                ],
              ] as [string, string | number | undefined, boolean][]
            ).map(([label, val, amber]) => (
              <div
                key={label}
                className={`rounded-2xl border p-5 ${amber ? 'bg-agri-warning border-amber-200' : 'bg-white border-agri-card-border'}`}
              >
                <p
                  className={`text-[12px] font-semibold uppercase tracking-wide mb-1 ${amber ? 'text-agri-amber' : 'text-agri-text-muted'}`}
                >
                  {label}
                </p>
                <p
                  className={`font-sora font-extrabold text-[26px] ${amber ? 'text-agri-amber' : 'text-agri-text-primary'}`}
                >
                  {statsLoading ? '—' : (val ?? 0)}
                </p>
              </div>
            ))}
          </div>

          {/* Verification queue */}
          <div className="bg-white rounded-2xl border border-agri-card-border overflow-hidden">
            <div className="px-6 py-4 border-b border-agri-card-border">
              <h3 className="font-sora font-bold text-[15px] text-agri-text-primary">
                Verification Queue
              </h3>
              <p className="text-[12px] text-agri-text-muted mt-0.5">
                Users who haven't been marked verified yet
              </p>
            </div>
            {pending.length === 0 ? (
              <div className="px-6 py-10 text-center text-[13px] text-agri-text-muted">
                No users pending verification.
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-agri-canvas">
                  <tr>
                    {['User', 'Role', 'Location', 'Joined', 'Actions'].map(h => (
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
                  {pending.map(u => (
                    <tr
                      key={u.uid}
                      className="border-t border-agri-card-border hover:bg-agri-canvas/50 transition-colors"
                    >
                      <td className="px-6 py-4 font-medium text-[13px] text-agri-text-primary">
                        {u.name || u.email || u.phone || u.uid}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-badge capitalize ${ROLE_BADGES[u.role] ?? ROLE_BADGES.renter}`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[13px] text-agri-text-secondary">
                        {u.district && u.province ? `${u.district}, ${u.province}` : '—'}
                      </td>
                      <td className="px-6 py-4 text-[13px] text-agri-text-muted">
                        {typeof u.createdAt?.toDate === 'function'
                          ? u.createdAt.toDate().toLocaleDateString('en-ZM', {
                              day: 'numeric',
                              month: 'short',
                            })
                          : '—'}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleVerify(u.uid, true)}
                          disabled={actingOn === u.uid}
                          className="bg-agri-soft-green text-agri-green font-semibold text-[12px] px-3 py-1.5 rounded-lg hover:bg-agri-soft-green/80 transition-colors disabled:opacity-50"
                        >
                          {actingOn === u.uid ? 'Verifying…' : 'Verify'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
