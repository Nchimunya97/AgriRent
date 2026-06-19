import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { subscribeEquipmentList } from '../services/equipmentService'
import type { EquipmentDoc } from '../lib/types'
import { UserAvatarMenu, NotificationBell } from '../components/UserAvatarMenu'

const CATEGORIES = [
  'All Equipment',
  'Tractors',
  'Combine Harvesters',
  'Planters',
  'Disc Harrows',
  'Crop Sprayers',
  'Irrigation Pumps',
  'Threshers',
]

const GRADIENTS = [
  'linear-gradient(135deg, #122A1C, #2D6B45)',
  'linear-gradient(135deg, #3D2800, #8B5A10)',
  'linear-gradient(135deg, #152035, #2D4A7C)',
  'linear-gradient(135deg, #1A2E1A, #3D6B3D)',
]

function StarIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="#D4810A">
      <path d="M6 1l1.4 2.9 3.1.4-2.3 2.2.6 3.1L6 8.1 3.2 9.6l.6-3.1L1.5 4.3l3.1-.4L6 1z" />
    </svg>
  )
}

export function Search() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Equipment')
  const [sort, setSort] = useState('Newest')
  const [items, setItems] = useState<EquipmentDoc[]>([])
  const [loading, setLoading] = useState(true)
  const locationState = location.state as { justSignedIn?: boolean; userName?: string } | null
  const [showWelcome, setShowWelcome] = useState(!!locationState?.justSignedIn)
  const [bannerLeaving, setBannerLeaving] = useState(false)
  const [bannerFirstName] = useState((locationState?.userName ?? null)?.split(' ')[0] ?? null)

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

  useEffect(() => {
    setLoading(true)
    const unsub = subscribeEquipmentList({ available: true }, data => {
      setItems(data)
      setLoading(false)
    })
    return unsub
  }, [])

  const filtered = items
    .filter(e => {
      const matchCat = category === 'All Equipment' || e.category === category
      const matchSearch =
        !search ||
        e.name.toLowerCase().includes(search.toLowerCase()) ||
        e.type.toLowerCase().includes(search.toLowerCase()) ||
        e.brand.toLowerCase().includes(search.toLowerCase())
      return matchCat && matchSearch
    })
    .sort((a, b) => {
      if (sort === 'Price: Low to High') return a.pricePerDay - b.pricePerDay
      if (sort === 'Price: High to Low') return b.pricePerDay - a.pricePerDay
      if (sort === 'Top Rated') return b.rating - a.rating
      return 0
    })

  const firstName = bannerFirstName

  return (
    <div className="min-h-screen bg-agri-canvas page-enter">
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
      <header className="h-16 sticky top-0 z-50 bg-white border-b border-agri-card-border flex items-center px-6 gap-4">
        <Link to="/" className="flex items-center gap-2 no-underline shrink-0">
          <div className="w-7 h-7 rounded-lg bg-agri-green flex items-center justify-center">
            <span className="text-white font-sora font-bold text-xs">AR</span>
          </div>
          <span className="font-sora font-bold text-agri-text-primary hidden sm:block">
            AgriRent
          </span>
        </Link>

        <div className="flex-1 max-w-[520px] mx-auto relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 text-agri-text-muted"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search equipment, brand, type…"
            className="w-full pl-9 pr-4 py-2 border border-agri-muted-border rounded-xl bg-agri-canvas text-[14px] text-agri-text-primary placeholder-agri-text-muted focus:border-agri-green focus:outline-none transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 bg-agri-soft-green px-3 py-1.5 rounded-lg">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2D5C40"
              strokeWidth="2"
            >
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span className="text-[13px] font-semibold text-agri-green">
              {user?.province || 'Lusaka'}
            </span>
          </div>
          {user && <NotificationBell />}
          <UserAvatarMenu />
        </div>
      </header>

      <div className="bg-white border-b border-agri-card-border px-6 py-3 flex items-center gap-2 overflow-x-auto scrollbar-none">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`shrink-0 px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors border ${
              category === cat
                ? 'bg-agri-green text-white border-agri-green'
                : 'bg-white text-agri-text-secondary border-agri-card-border hover:border-agri-green/40'
            }`}
          >
            {cat}
          </button>
        ))}
        <div className="ml-auto shrink-0">
          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
            className="text-[13px] font-semibold text-agri-text-secondary border border-agri-card-border px-3 py-1.5 rounded-lg bg-white focus:outline-none focus:border-agri-green transition-colors"
          >
            {['Newest', 'Price: Low to High', 'Price: High to Low', 'Top Rated'].map(o => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="max-w-[1100px] mx-auto px-6 py-6">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-agri-green border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <p className="text-[14px] text-agri-text-secondary mb-4">
              <span className="font-semibold text-agri-text-primary">
                {filtered.length} results
              </span>{' '}
              available in Zambia
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((item, i) => {
                const gradient = item.gradient || GRADIENTS[i % GRADIENTS.length]
                return (
                  <div
                    key={item.id}
                    onClick={() => navigate(`/equipment/${item.id}`)}
                    className="bg-white rounded-2xl border border-agri-card-border overflow-hidden cursor-pointer group hover:shadow-lg transition-shadow"
                  >
                    <div className="h-[170px] relative overflow-hidden">
                      {item.photos?.[0] ? (
                        <img
                          src={item.photos[0]}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full" style={{ background: gradient }} />
                      )}
                      {item.rating >= 4.8 && (
                        <span className="absolute top-3 left-3 bg-agri-amber text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-badge">
                          Top Rated
                        </span>
                      )}
                      <span className="absolute top-3 right-3 bg-black/40 text-white text-[11px] px-2 py-1 rounded-badge backdrop-blur-sm">
                        {item.district}
                      </span>
                      <span className="absolute bottom-3 left-3 bg-black/40 text-white text-[11px] px-2 py-1 rounded-badge backdrop-blur-sm">
                        {item.condition}
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="font-sora font-bold text-[14px] text-agri-text-primary group-hover:text-agri-green transition-colors">
                        {item.name}
                      </h3>
                      <p className="text-[12px] text-agri-text-muted mt-0.5">
                        {item.type} · {item.hp} HP
                      </p>
                      <div className="flex items-center justify-between mt-3">
                        <span className="font-sora font-bold text-[15px] text-agri-green">
                          K{item.pricePerDay.toLocaleString()}
                          <span className="text-[11px] font-normal text-agri-text-muted">/day</span>
                        </span>
                        <div className="flex items-center gap-1">
                          <StarIcon />
                          <span className="text-[12px] font-medium text-agri-text-secondary">
                            {item.rating.toFixed(1)}
                          </span>
                          <span className="text-[11px] text-agri-text-muted">
                            ({item.reviewCount})
                          </span>
                        </div>
                      </div>
                      <p className="text-[12px] text-agri-text-muted mt-1">
                        {item.district}, {item.province}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            {filtered.length === 0 && (
              <div className="text-center py-20">
                <div className="w-14 h-14 rounded-full bg-agri-canvas border-2 border-dashed border-agri-card-border flex items-center justify-center mx-auto mb-4">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#9CA3AF"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.35-4.35" />
                  </svg>
                </div>
                <h3 className="font-sora font-bold text-[18px] text-agri-text-primary mb-2">
                  No equipment found
                </h3>
                <p className="text-agri-text-secondary text-[14px] mb-4">
                  Try a different search or category
                </p>
                {(user?.role === 'owner' || user?.role === 'both') && (
                  <button
                    onClick={() => navigate('/owner/add-equipment')}
                    className="bg-agri-green text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-[#245234] transition-colors"
                  >
                    List Your Equipment
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
