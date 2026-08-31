import { Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { subscribeEquipmentList } from '../services/equipmentService'
import type { EquipmentDoc } from '../lib/types'
import { CardSkeleton } from '../components/Spinner'
import { useAuth } from '../context/AuthContext'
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

const HOW_IT_WORKS_RENTER = [
  {
    step: '01',
    title: 'Search & Discover',
    body: 'Browse farm equipment across all 10 Zambian provinces. Filter by type, HP, availability, and distance from your farm.',
  },
  {
    step: '02',
    title: 'Book & Pay Securely',
    body: 'Use our transparent ZMW rate calculator. Payments are held in escrow and only released when you confirm the equipment arrived safely.',
    accent: true,
  },
  {
    step: '03',
    title: 'Pick Up & Get Working',
    body: 'A digital checklist and photo handover keeps both parties protected. Return the equipment and your escrow is released to the owner.',
  },
]

const HOW_IT_WORKS_OWNER = [
  {
    step: '01',
    title: 'List Your Equipment',
    body: 'Add photos, set your daily ZMW rate, and choose your availability calendar. Your listing goes live in minutes.',
  },
  {
    step: '02',
    title: 'Accept Bookings',
    body: 'Review rental requests and approve the ones that suit you. AgriRent notifies you instantly when a farmer books your machine.',
    accent: true,
  },
  {
    step: '03',
    title: 'Get Paid in ZMW',
    body: 'Funds are released to your Airtel Money, MTN MoMo, or Zanaco account once the rental is confirmed complete.',
  },
]

const FEATURES = [
  {
    icon: 'shield',
    title: 'Secure Escrow',
    body: 'ZMW payments held safely until verified return',
  },
  { icon: 'map', title: 'GPS Tracking', body: 'Real-time location for every active rental' },
  {
    icon: 'wifi-off',
    title: 'Offline-First',
    body: 'Mobile app works without internet connection',
  },
  {
    icon: 'trending-up',
    title: 'Fair Pricing',
    body: 'Transparent rates based on demand, season, and distance',
  },
]

const TESTIMONIALS = [
  {
    name: 'Blessings Mwale',
    role: 'Maize Farmer',
    province: 'Eastern Province',
    quote:
      'I rented a John Deere tractor for my planting season through AgriRent. What used to take 3 weeks now takes 4 days. My yield this year was the best I have ever had.',
    initials: 'BM',
  },
  {
    name: 'Chanda Phiri',
    role: 'Equipment Owner',
    province: 'Copperbelt',
    quote:
      'My Massey Ferguson was sitting idle for 6 months of the year. Now I earn K4,800 per week renting it out. AgriRent handles the contracts and payments automatically.',
    initials: 'CP',
  },
  {
    name: 'Grace Tembo',
    role: 'Smallholder Farmer',
    province: 'Southern Province',
    quote:
      'As a first-time renter I was nervous, but the app guides you through everything. The GPS tracking meant I always knew where the sprayer was on my fields.',
    initials: 'GT',
  },
  {
    name: 'Kondwani Banda',
    role: 'Combine Owner',
    province: 'Central Province',
    quote:
      'My harvester used to sit in the shed for most of the year. It is now booked out almost every week during harvest season, and I set the price myself.',
    initials: 'KB',
  },
  {
    name: 'Mwansa Chola',
    role: 'Cooperative Chair',
    province: 'Northern Province',
    quote:
      'Our farming cooperative pools bookings through AgriRent instead of one truck for the whole group. Everyone gets equipment on time now, not just whoever asks first.',
    initials: 'MC',
  },
  {
    name: 'Precious Zulu',
    role: 'Vegetable Farmer',
    province: 'Lusaka Province',
    quote:
      'I book an irrigation pump for two weeks at planting time and send it back. No loan, no maintenance costs sitting idle the rest of the year.',
    initials: 'PZ',
  },
]

const TESTIMONIAL_COLUMNS = [
  TESTIMONIALS.slice(0, 2),
  TESTIMONIALS.slice(2, 4),
  TESTIMONIALS.slice(4, 6),
]

function TestimonialCard({ t }: { t: (typeof TESTIMONIALS)[number] }) {
  return (
    <div className="group bg-white rounded-2xl border border-agri-card-border p-6 hover:shadow-lg hover:border-agri-green/30 transition-all duration-200 shrink-0">
      <div className="flex items-center gap-0.5 mb-4">
        {[...Array(5)].map((_, i) => (
          <StarIcon key={i} />
        ))}
      </div>
      <p className="text-[14px] text-agri-text-secondary leading-relaxed mb-5 italic">
        "{t.quote}"
      </p>
      <div className="flex items-center gap-3 pt-4 border-t border-agri-card-border">
        <div className="w-9 h-9 rounded-full bg-agri-green/20 flex items-center justify-center shrink-0">
          <span className="font-sora font-bold text-[12px] text-agri-green">{t.initials}</span>
        </div>
        <div>
          <p className="font-sora font-bold text-[13px] text-agri-text-primary">{t.name}</p>
          <p className="text-[12px] text-agri-text-muted">
            {t.role} · {t.province}
          </p>
        </div>
      </div>
    </div>
  )
}

const HERO_IMAGES = [
  {
    src: '/Images/john-deere-5075e-3300d25c-11699519-01_800x600.jpg',
    label: 'John Deere 5075E',
  },
  {
    src: '/Images/Combine%20Havestor.webp',
    label: 'Combine Harvester',
  },
  {
    src: '/Images/Sprayer.jpg',
    label: 'Crop Sprayer',
  },
  {
    src: '/Images/marsifergason.jpg',
    label: 'Massey Ferguson 385',
  },
]

const FALLBACK_GRADIENTS = [
  'linear-gradient(135deg, #122A1C, #2D6B45)',
  'linear-gradient(135deg, #3D2800, #8B5A10)',
  'linear-gradient(135deg, #152035, #2D4A7C)',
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

function EquipmentCard({ item, index }: { item: EquipmentDoc; index: number }) {
  const navigate = useNavigate()
  const photo = item.photos?.[0]
  const gradient = item.gradient || FALLBACK_GRADIENTS[index % FALLBACK_GRADIENTS.length]

  return (
    <div
      onClick={() => navigate(`/equipment/${item.id}`)}
      className="bg-white rounded-2xl border border-agri-card-border overflow-hidden cursor-pointer group hover:shadow-lg transition-shadow"
    >
      <div className="h-[170px] relative overflow-hidden">
        {photo ? (
          <img
            src={photo}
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
          {item.province}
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
            K{item.pricePerDay.toLocaleString()}
            <span className="text-[12px] font-normal text-agri-text-muted">/day</span>
          </span>
          <div className="flex items-center gap-1">
            <StarIcon />
            <span className="text-[12px] font-medium text-agri-text-secondary">
              {item.rating?.toFixed(1) ?? '—'}
            </span>
            <span className="text-[11px] text-agri-text-muted">({item.reviewCount ?? 0})</span>
          </div>
        </div>
        <p className="text-[12px] text-agri-text-muted mt-1">
          {item.district}, {item.province}
        </p>
      </div>
    </div>
  )
}

export function Landing() {
  const { user } = useAuth()
  const [activeCategory, setActiveCategory] = useState('All Equipment')
  const [howItWorksTab, setHowItWorksTab] = useState<'renter' | 'owner'>('renter')
  const [featured, setFeatured] = useState<EquipmentDoc[]>([])
  const [featuredLoading, setFeaturedLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const unsub = subscribeEquipmentList({ available: true }, items => {
      setFeatured(items.slice(0, 3))
      setFeaturedLoading(false)
    })
    return unsub
  }, [])

  const steps = howItWorksTab === 'renter' ? HOW_IT_WORKS_RENTER : HOW_IT_WORKS_OWNER

  return (
    <div className="min-h-screen bg-agri-canvas page-enter scroll-smooth">
      {/* NAV */}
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
          <Link
            to="/search"
            className="text-[14px] text-white/70 hover:text-white no-underline transition-colors font-medium"
          >
            Browse Equipment
          </Link>
          <Link
            to="/onboarding"
            className="text-[14px] text-white/70 hover:text-white no-underline transition-colors font-medium"
          >
            List Equipment
          </Link>
          <a
            href="#how-it-works"
            className="text-[14px] text-white/70 hover:text-white no-underline transition-colors font-medium"
          >
            How It Works
          </a>
        </div>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <NotificationBell variant="dark" />
              <UserAvatarMenu />
            </>
          ) : (
            <>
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
            </>
          )}
        </div>
      </nav>

      {/* HERO — split layout on desktop */}
      <section
        className="relative overflow-hidden"
        style={{ background: 'radial-gradient(ellipse at 30% 50%, #122A1C 0%, #071A0F 100%)' }}
      >
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 items-center min-h-[calc(100vh-72px)] px-8 gap-12">
          {/* Left: text */}
          <div className="py-20 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-agri-green/20 border border-agri-green/30 text-agri-success text-[13px] font-semibold px-4 py-2 rounded-full mb-6">
              <span className="relative flex w-2 h-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-agri-success opacity-75" />
                <span className="relative inline-flex w-2 h-2 rounded-full bg-agri-success" />
              </span>
              Connecting Zambian Farmers with Equipment
            </div>
            <h1
              className="font-sora font-extrabold text-white leading-tight mb-6"
              style={{ fontSize: 'clamp(36px, 5vw, 68px)' }}
            >
              Rent Farm Equipment.
              <br />
              <span className="text-agri-success">Grow More.</span>
            </h1>
            <p className="text-white/60 text-[17px] leading-relaxed mb-8 max-w-lg mx-auto lg:mx-0">
              Connect with equipment owners across Zambia. Tractors, harvesters, planters and more —
              available by the day or week in ZMW.
            </p>
            <div className="flex gap-4 justify-center lg:justify-start flex-wrap">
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
            <div className="flex gap-10 justify-center lg:justify-start mt-14 pt-10 border-t border-white/10">
              {[
                ['10+', 'Provinces Covered'],
                ['500+', 'Farmers Registered'],
                ['100+', 'Equipment Listed'],
              ].map(([val, label]) => (
                <div key={label}>
                  <div className="font-sora font-extrabold text-white text-[28px]">{val}</div>
                  <div className="text-white/50 text-[13px] mt-1">{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: staggered image grid (desktop only) */}
          <div className="hidden lg:grid grid-cols-2 gap-4 py-20">
            {HERO_IMAGES.map((img, i) => (
              <div
                key={i}
                className={`rounded-2xl overflow-hidden shadow-2xl border border-white/10 group ${i % 2 === 1 ? 'mt-8' : ''}`}
                style={{
                  transform: i === 1 ? 'rotate(1.5deg)' : i === 2 ? 'rotate(-1deg)' : 'none',
                }}
              >
                <div className="h-36 overflow-hidden">
                  <img
                    src={img.src}
                    alt={img.label}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="bg-white/5 backdrop-blur-md px-3 py-2 border-t border-white/10">
                  <p className="text-white text-[12px] font-semibold font-sora truncate">
                    {img.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS — tabbed */}
      <section id="how-it-works" className="py-20 px-8 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-sora font-bold text-[28px] text-agri-text-primary text-center mb-2">
            How It Works
          </h2>
          <p className="text-agri-text-secondary text-center mb-8">
            Whether you are renting or listing, we have got you covered
          </p>

          <div className="flex justify-center mb-10">
            <div className="inline-flex bg-agri-canvas border border-agri-card-border rounded-xl p-1 gap-1">
              <button
                onClick={() => setHowItWorksTab('renter')}
                className={`px-6 py-2 rounded-lg text-[14px] font-semibold transition-all ${howItWorksTab === 'renter' ? 'bg-agri-green text-white shadow-sm' : 'text-agri-text-secondary hover:text-agri-green'}`}
              >
                I want to Rent
              </button>
              <button
                onClick={() => setHowItWorksTab('owner')}
                className={`px-6 py-2 rounded-lg text-[14px] font-semibold transition-all ${howItWorksTab === 'owner' ? 'bg-agri-green text-white shadow-sm' : 'text-agri-text-secondary hover:text-agri-green'}`}
              >
                I want to List
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map(item => (
              <div
                key={item.step}
                className="group p-6 rounded-2xl border border-agri-card-border bg-white hover:scale-[1.03] hover:shadow-xl transition-all duration-300 cursor-default relative overflow-hidden"
              >
                <div
                  className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
                  style={{ background: 'linear-gradient(90deg, #2D5C40, #D4810A)' }}
                />
                <span className="font-sora font-extrabold text-[32px] text-agri-green/50 group-hover:text-agri-green/80 leading-none transition-colors">
                  {item.step}
                </span>
                <h3 className="font-sora font-bold text-[17px] text-agri-text-primary mt-3 mb-2 group-hover:text-agri-green transition-colors">
                  {item.title}
                </h3>
                <p className="text-[14px] text-agri-text-secondary leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BROWSE BY CATEGORY */}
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
                className={`px-4 py-2 rounded-full text-[13px] font-semibold transition-colors border ${activeCategory === cat ? 'bg-agri-green text-white border-agri-green' : 'bg-white text-agri-text-secondary border-agri-card-border hover:border-agri-green hover:text-agri-green'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED EQUIPMENT */}
      <section className="py-12 px-8 bg-agri-canvas">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-sora font-bold text-[22px] text-agri-text-primary">
                Featured Equipment
              </h2>
              {!featuredLoading && featured.length > 0 && (
                <p className="text-[12px] text-agri-text-muted mt-0.5">
                  Live listings from Zambian farmers
                </p>
              )}
            </div>
            <button
              onClick={() => navigate('/search')}
              className="text-agri-green text-[14px] font-semibold hover:underline"
            >
              View all →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {featuredLoading ? (
              <>
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
              </>
            ) : featured.length === 0 ? (
              <div className="col-span-3 text-center py-12 bg-white rounded-2xl border border-agri-card-border">
                <p className="text-agri-text-secondary text-[14px] mb-3">
                  No equipment listed yet.
                </p>
                <button
                  onClick={() => navigate('/onboarding')}
                  className="bg-agri-green text-white font-semibold px-5 py-2 rounded-xl text-[13px] hover:bg-[#245234] transition-colors"
                >
                  Be the first to list →
                </button>
              </div>
            ) : (
              featured.map((item, i) => <EquipmentCard key={item.id} item={item} index={i} />)
            )}
          </div>
        </div>
      </section>

      {/* BUILT FOR ZAMBIA */}
      <section className="py-16 px-8 bg-white">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="font-sora font-bold text-[28px] text-agri-text-primary mb-4">
              Built for Zambian Farmers. <span className="text-agri-green">Free to join.</span>
            </h2>
            <p className="text-agri-text-secondary text-[15px] leading-relaxed mb-8">
              AgriRent removes the capital barrier of owning expensive machinery. Rent what you
              need, when you need it, at transparent ZMW prices — with full insurance and GPS
              tracking.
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
                className="group bg-agri-canvas rounded-xl p-5 border border-agri-card-border hover:border-agri-green/40 hover:shadow-md transition-all duration-200"
              >
                <div className="w-10 h-10 rounded-xl bg-agri-green text-white mb-3 flex items-center justify-center group-hover:bg-[#245234] transition-colors duration-200">
                  {featureIcons[feat.icon]}
                </div>
                <h4 className="font-sora font-bold text-[14px] text-agri-text-primary mb-1 group-hover:text-agri-green transition-colors">
                  {feat.title}
                </h4>
                <p className="text-[12px] text-agri-text-secondary">{feat.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-16 px-8 bg-agri-canvas border-t border-agri-card-border">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-sora font-bold text-[28px] text-agri-text-primary text-center mb-2">
            Trusted by Zambian Farmers
          </h2>
          <p className="text-agri-text-secondary text-center mb-10">
            Real stories from farmers across the country
          </p>
          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 h-[560px] overflow-hidden">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-agri-canvas to-transparent z-10" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-agri-canvas to-transparent z-10" />
            {TESTIMONIAL_COLUMNS.map((column, i) => (
              <div key={i} className="overflow-hidden">
                <div
                  className="flex flex-col gap-6 animate-[marquee-up_linear_infinite] hover:[animation-play-state:paused]"
                  style={{ animationDuration: `${22 + i * 4}s` }}
                >
                  {[...column, ...column].map((t, j) => (
                    <TestimonialCard key={`${t.name}-${j}`} t={t} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-10 px-8" style={{ background: '#0F2418' }}>
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-agri-green flex items-center justify-center">
              <span className="text-white font-sora font-bold text-xs">AR</span>
            </div>
            <span className="font-sora font-bold text-white">AgriRent</span>
          </div>
          <p className="text-white/40 text-[13px]">© 2026 AgriRent Zambia. All rights reserved.</p>
          <div className="flex gap-6">
            {[
              ['Privacy', '/privacy'],
              ['Terms', '/terms'],
              ['Support', '/support'],
            ].map(([label, to]) => (
              <Link
                key={label}
                to={to}
                className="text-white/50 hover:text-white text-[13px] no-underline transition-colors"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}
