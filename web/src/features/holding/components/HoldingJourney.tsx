import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
const landscape2 = '/ultra_wide_landscape_2.jpeg'

const steps = [
  {
    topLabel: 'INSIGHT',
    icon: 'edit',
    dotBg: 'bg-[#4355A5]',
    title: 'Founder & Vision',
    date: 'Early 2024',
    isNow: false,
    bullets: [
      'Ultra-endurance athlete and adventurer who saw how fragmented the sports and adventure world was.',
      'Built Flinki to solve the missing identity layer for athletes and adventurers.',
    ],
  },
  {
    topLabel: 'VALIDATION',
    icon: 'rocket_launch',
    dotBg: 'bg-[#4355A5]',
    title: 'Initial Design & Concept Mapping',
    date: 'July 2024 – May 2025',
    isNow: false,
    bullets: ['11 months market validation, product design, and architecture'],
  },
  {
    topLabel: 'TRACTION',
    icon: 'favorite',
    dotBg: 'bg-[#4355A5]',
    title: 'Beta – Private',
    date: 'Jun 2025 – July 2025',
    isNow: false,
    bullets: [
      'Closed beta launch',
      '~100 athletes and early users',
      'Product testing and feedback',
      'Early validation of demand',
    ],
  },
  {
    topLabel: 'LEARNING',
    icon: 'trending_up',
    dotBg: 'bg-[#4355A5]',
    title: 'MVP Launch',
    date: 'Oct 2025 – Mar 2026',
    isNow: false,
    bullets: [
      'UAE',
      '2,700+ registered users',
      'Organic growth',
      'Partnerships',
      'School onboarding',
      'Local Ambassador network',
    ],
  },
  {
    topLabel: 'AI TRANSITION',
    icon: 'code',
    dotBg: 'bg-[#DF4C27]',
    title: 'Flinki 2.0 Design & Build',
    date: 'Apr 2026 – Sept 2026',
    isNow: true,
    bullets: [
      'Rebuilt for scale',
      'AI-powered profile automation',
      'Wearable integrations',
      'Exportable CVs and timelines',
      'Leaderboards',
      'Testing and optimization',
    ],
  },
  {
    topLabel: 'SCALE',
    icon: 'public',
    dotBg: 'bg-[#4355A5]',
    title: 'UK Launch → Global Rollout',
    date: 'Q4 2026 onward',
    isNow: false,
    bullets: [
      'UK launch',
      'Scale partnerships',
      'International CVs expansion',
      'Leaderboards',
      'Testing & optimisation',
    ],
  },
]

const INTERVAL_MS = 2800
const doubled = [...steps, ...steps]

export function HoldingJourney() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  const [itemsPerView, setItemsPerView] = useState(2)
  const [index, setIndex] = useState(0)
  const [animated, setAnimated] = useState(true)
  useEffect(() => {
    const update = () => setItemsPerView(window.innerWidth >= 900 ? 3 : 2)
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  useEffect(() => {
    const id = setInterval(() => {
      setAnimated(true)
      setIndex(prev => prev + 1)
    }, INTERVAL_MS)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (index >= steps.length) {
      const id = setTimeout(() => {
        setAnimated(false)
        setIndex(0)
      }, 420)
      return () => clearTimeout(id)
    }
  }, [index])

  useEffect(() => {
    if (!animated) {
      const id = setTimeout(() => setAnimated(true), 50)
      return () => clearTimeout(id)
    }
  }, [animated])

  const itemWidthPct = 100 / itemsPerView
  const translateX = -(index * itemWidthPct)

  return (
    <motion.section
      id="journey"
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="relative py-8 md:py-14 px-6 md:px-12 overflow-hidden min-h-[100dvh] lg:min-h-fit flex flex-col justify-center"
    >
      {/* Background image */}
      <img
        src={landscape2}
        alt=""
        aria-hidden
        className="absolute inset-0 w-full h-full object-cover object-center blur-sm scale-110 select-none pointer-events-none"
        draggable={false}
      />
      {/* Dark purple wash */}
      <div className="absolute inset-0 bg-[#210366]/70 pointer-events-none" />
      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 75% 75% at center, transparent 40%, rgba(33,3,102,0.85) 80%, rgba(33,3,102,0.60) 100%)',
        }}
      />
      {/* Top fade — blends from HoldingFeatures */}
      <div
        className="absolute top-0 left-0 right-0 h-32 pointer-events-none"
        style={{ background: 'linear-gradient(to top, transparent, #210366)' }}
      />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 lg:px-8">
        {/* Header */}
        <div className="text-center mb-10 md:mb-14">
          <h2 className="font-display font-black text-3xl md:text-4xl text-[#F3F2F3] leading-tight">
            Built through real-world testing
          </h2>
          <p className="text-[#CACAC9] text-sm leading-relaxed mt-4 max-w-sm mx-auto">
            We've learned, evolved and now we're building Flinki for the future of sports and
            adventure.
          </p>
        </div>

        {/* ── Carousel — mobile & tablet ── */}
        <div className="lg:hidden overflow-hidden">
          {/* Year range */}
          <div className="flex items-center gap-3 mb-5">
            <span className="text-[#DF4C27] font-display font-black text-base flex-shrink-0">
              2024
            </span>
            <div className="flex-1 h-px bg-[#4355A5]/40" />
            <span className="text-[#DF4C27] font-display font-black text-base flex-shrink-0">
              2026
            </span>
          </div>

          <div
            className="flex"
            style={{
              transform: `translateX(${translateX}%)`,
              transition: animated ? 'transform 0.42s ease-in-out' : 'none',
            }}
          >
            {doubled.map((step, i) => (
              <div key={i} style={{ width: `${itemWidthPct}%`, flexShrink: 0 }} className="px-2">
                <div
                  className={`relative border rounded-2xl p-4 h-full flex flex-col overflow-hidden ${
                    step.isNow
                      ? 'bg-[#DF4C27]/10 border-[#DF4C27]/40'
                      : 'bg-[#F3F2F3]/5 border-[#CACAC9]/20'
                  }`}
                >
                  {step.isNow && (
                    <span className="absolute top-3 right-3 bg-[#DF4C27] text-[#F3F2F3] text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full leading-none">
                      NOW
                    </span>
                  )}
                  <div
                    className={`w-10 h-10 rounded-full ${step.dotBg} flex items-center justify-center flex-shrink-0 mb-3 ${step.isNow ? 'ring-2 ring-[#DF4C27]/60 ring-offset-2 ring-offset-transparent' : ''}`}
                  >
                    <span className="material-symbols-outlined text-[#F3F2F3] text-base leading-none">
                      {step.icon}
                    </span>
                  </div>
                  <span className="text-[#4355A5] font-bold text-[10px] tracking-widest uppercase mb-1 block">
                    {step.topLabel}
                  </span>
                  <p className="font-display font-bold text-sm leading-tight text-[#F3F2F3]">
                    {step.title}
                  </p>
                  {step.date && (
                    <p
                      className={`text-[10px] mt-1 leading-snug ${step.isNow ? 'text-[#DF4C27] font-semibold' : 'text-[#CACAC9]'}`}
                    >
                      {step.date}
                    </p>
                  )}
                  <ul className="mt-3 flex-1">
                    {step.bullets.map(b => (
                      <li key={b} className="flex items-start gap-1.5 py-0.5">
                        <span className="text-[#4355A5] text-[10px] mt-0.5 flex-shrink-0">•</span>
                        <span
                          className={`text-[11px] leading-relaxed ${step.isNow ? 'text-[#F3F2F3]' : 'text-[#CACAC9]/60'}`}
                        >
                          {b}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center gap-1.5 mt-5">
            {steps.map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  setAnimated(true)
                  setIndex(i)
                }}
                className={`rounded-full transition-all duration-300 ${
                  index % steps.length === i
                    ? 'w-4 h-1.5 bg-[#4355A5]'
                    : 'w-1.5 h-1.5 bg-[#CACAC9]/20'
                }`}
              />
            ))}
          </div>
        </div>

        {/* ── Grid — desktop only ── */}
        <div className="relative hidden lg:block">
          {/*
            Top label row = h-6 (24px) + mb-3 (12px) = 36px
            Dot center    = 36px + 24px (half of h-12) = 60px → top-[60px]
            2024/2026 sit on the same line, outside the grid
          */}
          <div className="absolute top-[60px] left-0 right-0 flex items-center z-0 pointer-events-none">
            <span className="text-[#DF4C27] font-display font-black text-base pr-3 flex-shrink-0">
              2024
            </span>
            <div className="flex-1 h-px border-t border-dashed border-[#4355A5]" />
            <span className="text-[#DF4C27] font-display font-black text-base pl-3 flex-shrink-0">
              2026
            </span>
          </div>

          <div className="grid grid-cols-6 gap-3 items-stretch">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.4, delay: i * 0.12, ease: 'easeOut' }}
                className="flex flex-col items-center text-center h-full"
              >
                {/* Top label centered above dot */}
                <div className="flex items-center justify-center w-full mb-3 h-6">
                  <span
                    className={`font-bold text-[9px] xl:text-[10px] tracking-widest uppercase whitespace-nowrap ${step.isNow ? 'text-[#DF4C27]' : 'text-white'}`}
                  >
                    {step.topLabel}
                  </span>
                </div>

                {/* Dot — same structure as LandingJourney */}
                <div className="relative z-10 flex-shrink-0">
                  {step.isNow && (
                    <span className="absolute -inset-2 rounded-full bg-[#DF4C27]/20 animate-pulse" />
                  )}
                  <div
                    className={`w-12 h-12 rounded-full ${step.isNow ? 'bg-[#DF4C27]' : step.dotBg} flex items-center justify-center shadow-lg relative z-10 ${
                      step.isNow ? 'ring-2 ring-[#DF4C27] ring-offset-2 ring-offset-[#210366]' : ''
                    }`}
                  >
                    <span className="material-symbols-outlined text-[#F3F2F3] text-base leading-none">
                      {step.icon}
                    </span>
                  </div>
                </div>

                {/* Card below the dot — same structure as LandingJourney */}
                <div
                  className={`mt-4 w-full rounded-xl p-3 border transition-all flex-1 text-left ${
                    step.isNow
                      ? 'bg-[#DF4C27]/10 border-[#DF4C27]/40 shadow-[0_0_24px_rgba(223,76,39,0.15)]'
                      : 'bg-[#F3F2F3]/5 border-[#CACAC9]/20'
                  }`}
                >
                  {step.isNow && (
                    <span className="inline-flex items-center gap-1 bg-[#DF4C27] text-[#F3F2F3] text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full leading-none mb-2">
                      <span className="w-1 h-1 rounded-full bg-white animate-pulse" />
                      We are here
                    </span>
                  )}
                  <p className="font-display font-bold text-[#F3F2F3] text-xs leading-tight">
                    {step.title}
                  </p>
                  {step.date && (
                    <p
                      className={`text-[10px] mt-1 leading-snug ${step.isNow ? 'text-[#DF4C27] font-semibold' : 'text-[#CACAC9]'}`}
                    >
                      {step.date}
                    </p>
                  )}
                  <ul className="mt-2 w-full">
                    {step.bullets.map(b => (
                      <li key={b} className="flex items-start gap-1.5 py-0.5">
                        <span
                          className={`text-[10px] mt-0.5 flex-shrink-0 ${step.isNow ? 'text-[#DF4C27]' : 'text-[#4355A5]'}`}
                        >
                          •
                        </span>
                        <span
                          className={`text-[11px] leading-relaxed ${step.isNow ? 'text-[#F3F2F3]' : 'text-[#CACAC9]/60'}`}
                        >
                          {b}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  )
}
