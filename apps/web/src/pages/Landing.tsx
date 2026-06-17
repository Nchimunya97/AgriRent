import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'

const CATEGORIES = [
  'All Equipment',
  'Tractors',
  'Combine Harvesters',
  'Power Tillers',
  'Rotavators',
  'Crop Sprayers',
  'Irrigation Pumps',
  'Threshers',
]

const FEATURED = [
  {
    id: '1',
    name: 'Mahindra 575 DI',
    type: 'Tractor',
    hp: 42,
    price: 1200,
    rating: 4.8,
    reviews: 24,
    location: 'Ludhiana, PB',
    distance: '3.2 km',
    gradient: 'bg-tractor-thumb',
    topRated: true,
  },
  {
    id: '2',
    name: 'John Deere S680',
    type: 'Combine Harvester',
    hp: 380,
    price: 4500,
    rating: 4.9,
    reviews: 18,
    location: 'Amritsar, PB',
    distance: '8.1 km',
    gradient: 'bg-harvester-thumb',
    topRated: true,
  },
  {
    id: '3',
    name: 'VST Shakti 130D',
    type: 'Power Tiller',
    hp: 13,
    price: 650,
    rating: 4.6,
    reviews: 31,
    location: 'Jalandhar, PB',
    distance: '12.4 km',
    gradient: 'bg-tiller-thumb',
    topRated: false,
  },
]

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Search & Discover',
    body: 'Browse thousands of farm equipment listings near you. Filter by type, horsepower, location, and availability dates.',
  },
  {
    step: '02',
    title: 'Book Instantly',
    body: 'Use our smart rate calculator to build a transparent quote. Secure your booking with escrowed payment in minutes.',
    accent: true,
  },
  {
    step: '03',
    title: 'Track & Handover',
    body: 'GPS tracking, digital checklists, and photo evidence ensure smooth equipment handover and safe returns.',
  },
]

const FEATURES = [
  { icon: 'shield', title: 'Secure Escrow', body: 'Payments held safely until verified return' },
  { icon: 'map', title: 'GPS Tracking', body: 'Real-time location for every active rental' },
  {
    icon: 'wifi-off',
    title: 'Offline-First',
    body: 'Mobile app works without internet connection',
  },
  {
    icon: 'trending-up',
    title: 'Dynamic Pricing',
    body: 'Fair rates based on demand, season, and distance',
  },
]

function StarIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="#D4810A">
      <path d="M6 1l1.4 2.9 3.1.4-2.3 2.2.6 3.1L6 8.1 3.2 9.6l.6-3.1L1.5 4.3l3.1-.4L6 1z" />
    </svg>
  )
}

function ShieldIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  )
}
function MapIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}
function WifiOffIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <line x1="1" y1="1" x2="23" y2="23" />
      <path d="M16.72 11.06A10.94 10.94 0 0119 12.55M5 12.55a10.94 10.94 0 015.17-2.39M10.71 5.05A16 16 0 0122.56 9M1.42 9a15.91 15.91 0 014.7-2.88M8.53 16.11a6 6 0 016.95 0M12 20h.01" />
    </svg>
  )
}
function TrendingIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  )
}

const featureIcons: Record<string, React.ReactNode> = {
  shield: <ShieldIcon />,
  map: <MapIcon />,
  'wifi-off': <WifiOffIcon />,
  'trending-up': <TrendingIcon />,
}

function EquipmentCard({ item }: { item: (typeof FEATURED)[0] }) {
  const navigate = useNavigate()
  return (
    <div
      onClick={() => navigate(`/equipment/${item.id}`)}
      className="bg-white rounded-2xl border border-agri-card-border overflow-hidden cursor-pointer group hover:shadow-lg transition-shadow"
    >
      <div
        className={`h-[170px] relative ${item.gradient} bg-tractor-thumb`}
        style={{
          background:
            item.type === 'Tractor'
              ? 'linear-gradient(135deg, #122A1C, #2D6B45)'
              : item.type === 'Combine Harvester'
                ? 'linear-gradient(135deg, #3D2800, #8B5A10)'
                : 'linear-gradient(135deg, #152035, #2D4A7C)',
        }}
      >
        {item.topRated && (
          <span className="absolute top-3 left-3 bg-agri-amber text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-badge">
            Top Rated
          </span>
        )}
        <span className="absolute top-3 right-3 bg-black/40 text-white text-[11px] px-2 py-1 rounded-badge">
          {item.distance}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-sora font-bold text-[15px] text-agri-text-primary group-hover:text-agri-green transition-colors">
          {item.name}
        </h3>
        <p className="text-[12px] text-agri-text-muted mt-0.5">
          {item.type} · {item.hp} HP
        </p>
        <div className="flex items-center justify-between mt-3">
          <span className="font-sora font-bold text-[16px] text-agri-green">
            ₹{item.price.toLocaleString()}
            <span className="text-[12px] font-normal text-agri-text-muted">/day</span>
          </span>
          <div className="flex items-center gap-1">
            <StarIcon />
            <span className="text-[12px] font-medium text-agri-text-secondary">{item.rating}</span>
            <span className="text-[11px] text-agri-text-muted">({item.reviews})</span>
          </div>
        </div>
        <p className="text-[12px] text-agri-text-muted mt-1">{item.location}</p>
      </div>
    </div>
  )
}

export function Landing() {
  const [activeCategory, setActiveCategory] = useState('All Equipment')
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-agri-canvas">
      {/* Nav */}
      <nav
        className="h-[72px] sticky top-0 z-50 flex items-center px-8"
        style={{ background: 'linear-gradient(135deg, #0F2418 0%, #1A3328 100%)' }}
      >
        <Link to="/" className="flex items-center gap-2 no-underline">
          <div className="w-8 h-8 rounded-lg bg-agri-green flex items-center justify-center">
            <span className="text-white font-sora font-bold text-sm">AR</span>
          </div>
          <span className="font-sora font-bold text-white text-lg">AgriRent</span>
        </Link>
        <div className="flex-1 flex justify-center gap-8">
          {['For Renters', 'For Owners', 'How It Works', 'Pricing'].map(link => (
            <a
              key={link}
              href="#"
              className="text-[14px] text-white/70 hover:text-white no-underline transition-colors font-medium"
            >
              {link}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/signin"
            className="text-[14px] text-white/80 hover:text-white no-underline font-medium"
          >
            Sign In
          </Link>
          <Link
            to="/onboarding"
            className="bg-agri-green hover:bg-[#245234] text-white text-[14px] font-semibold px-4 py-2 rounded-badge no-underline transition-colors"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section
        className="min-h-screen flex items-center justify-center text-center px-8 py-20"
        style={{ background: 'radial-gradient(ellipse at center, #122A1C 0%, #071A0F 100%)' }}
      >
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-agri-green/20 border border-agri-green/30 text-agri-success text-[13px] font-semibold px-4 py-2 rounded-full mb-6">
            <span className="w-2 h-2 rounded-full bg-agri-success" />
            10,000+ Listings across India
          </div>
          <h1
            className="font-sora font-extrabold text-white leading-tight mb-6"
            style={{ fontSize: 'clamp(40px, 6vw, 76px)' }}
          >
            Rent Farm Equipment. <span className="text-agri-success">Grow More.</span>
          </h1>
          <p className="text-white/60 text-[18px] leading-relaxed mb-8 max-w-xl mx-auto">
            Connect with equipment owners near you. Tractors, harvesters, tillers and more —
            available by the hour or week.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <button
              onClick={() => navigate('/search')}
              className="bg-agri-green hover:bg-[#245234] text-white font-semibold text-[16px] px-8 py-3.5 rounded-badge transition-colors"
            >
              Browse Equipment
            </button>
            <button
              onClick={() => navigate('/onboarding')}
              className="bg-white/10 hover:bg-white/20 text-white font-semibold text-[16px] px-8 py-3.5 rounded-badge border border-white/20 transition-colors"
            >
              List Your Equipment
            </button>
          </div>
          {/* Stats strip */}
          <div className="flex gap-10 justify-center mt-14 pt-10 border-t border-white/10">
            {[
              ['10k+', 'Active Listings'],
              ['50k+', 'Farmers Served'],
              ['200+', 'Districts Covered'],
            ].map(([val, label]) => (
              <div key={label}>
                <div className="font-sora font-extrabold text-white text-[28px]">{val}</div>
                <div className="text-white/50 text-[13px] mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-8 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-sora font-bold text-[28px] text-agri-text-primary text-center mb-2">
            How It Works
          </h2>
          <p className="text-agri-text-secondary text-center mb-12">
            Three simple steps to get the equipment you need
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map(item => (
              <div
                key={item.step}
                className={`p-6 rounded-2xl border ${item.accent ? 'border-agri-green/30 bg-agri-soft-green/20' : 'border-agri-card-border bg-white'} relative`}
              >
                {item.accent && (
                  <div
                    className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
                    style={{ background: 'linear-gradient(90deg, #2D5C40, #D4810A)' }}
                  />
                )}
                <span className="font-sora font-extrabold text-[32px] text-agri-card-border leading-none">
                  {item.step}
                </span>
                <h3 className="font-sora font-bold text-[17px] text-agri-text-primary mt-3 mb-2">
                  {item.title}
                </h3>
                <p className="text-[14px] text-agri-text-secondary leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Browse by Category */}
      <section className="py-10 px-8 bg-agri-canvas border-t border-agri-card-border">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-sora font-bold text-[22px] text-agri-text-primary mb-5">
            Browse by Category
          </h2>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-[13px] font-semibold transition-colors border ${
                  activeCategory === cat
                    ? 'bg-agri-green text-white border-agri-green'
                    : 'bg-white text-agri-text-secondary border-agri-card-border hover:border-agri-green hover:text-agri-green'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Near You */}
      <section className="py-12 px-8 bg-agri-canvas">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-sora font-bold text-[22px] text-agri-text-primary">
              Featured Near You
            </h2>
            <button
              onClick={() => navigate('/search')}
              className="text-agri-green text-[14px] font-semibold hover:underline"
            >
              View all →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {FEATURED.map(item => (
              <EquipmentCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* Why AgriRent */}
      <section className="py-16 px-8 bg-white">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="font-sora font-bold text-[28px] text-agri-text-primary mb-4">
              Built for Indian Farmers. <span className="text-agri-green">Trusted by 50,000+.</span>
            </h2>
            <p className="text-agri-text-secondary text-[15px] leading-relaxed mb-8">
              AgriRent eliminates the capital burden of owning expensive machinery. Rent what you
              need, when you need it, at transparent prices — with full insurance and GPS tracking.
            </p>
            <button
              onClick={() => navigate('/onboarding')}
              className="bg-agri-green hover:bg-[#245234] text-white font-semibold px-6 py-3 rounded-badge transition-colors"
            >
              Join AgriRent Free
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {FEATURES.map(feat => (
              <div
                key={feat.title}
                className="bg-agri-canvas rounded-xl p-5 border border-agri-card-border"
              >
                <div className="w-10 h-10 rounded-xl bg-agri-soft-green flex items-center justify-center text-agri-green mb-3">
                  {featureIcons[feat.icon]}
                </div>
                <h4 className="font-sora font-bold text-[14px] text-agri-text-primary mb-1">
                  {feat.title}
                </h4>
                <p className="text-[12px] text-agri-text-secondary">{feat.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section
        className="py-16 px-8 text-center"
        style={{ background: 'linear-gradient(135deg, #0F2418 0%, #1A3328 100%)' }}
      >
        <h2 className="font-sora font-bold text-[28px] text-white mb-3">
          Ready to grow your harvest?
        </h2>
        <p className="text-white/60 text-[16px] mb-8 max-w-md mx-auto">
          Join thousands of farmers already using AgriRent. Free to sign up, no hidden fees.
        </p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => navigate('/search')}
            className="bg-agri-green hover:bg-[#245234] text-white font-semibold px-8 py-3.5 rounded-badge transition-colors"
          >
            Find Equipment Now
          </button>
          <button
            onClick={() => navigate('/onboarding')}
            className="bg-white/10 hover:bg-white/20 text-white font-semibold px-8 py-3.5 rounded-badge border border-white/20 transition-colors"
          >
            List Your Equipment
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-8" style={{ background: '#0F2418' }}>
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-agri-green flex items-center justify-center">
              <span className="text-white font-sora font-bold text-xs">AR</span>
            </div>
            <span className="font-sora font-bold text-white">AgriRent</span>
          </div>
          <p className="text-white/40 text-[13px]">© 2026 AgriRent. All rights reserved.</p>
          <div className="flex gap-6">
            {['Privacy', 'Terms', 'Support'].map(l => (
              <a
                key={l}
                href="#"
                className="text-white/50 hover:text-white text-[13px] no-underline transition-colors"
              >
                {l}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}
