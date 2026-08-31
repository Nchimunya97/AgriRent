import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import _xarrows, { Xwrapper, useXarrow } from 'react-xarrows'
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Xarrow = ((_xarrows as any).default ?? _xarrows) as React.ComponentType<any>

const profileMockup = '/profile-facing-front.png'
const flinkiLogo = '/flinki-logo-dark.png'
const landscape1 = '/ultra_wide_landscape_1.jpeg'

const features = [
  {
    icon: 'emoji_events',
    label: 'Race Platforms',
    desc: 'Your achievements across all major platforms.',
  },
  { icon: 'watch', label: 'Wearable Data', desc: 'Data streamed from your smart devices.' },
  {
    icon: 'photo_camera',
    label: 'Event Photography',
    desc: 'Your curated event photos and media.',
  },
  {
    icon: 'school',
    label: 'Qualifications',
    desc: 'Certificates, qualifications, and agreements.',
  },
  { icon: 'sports', label: 'Club Records', desc: 'Key club achievements and records.' },
  { icon: 'explore', label: 'Adventures', desc: 'Adventures from new terrains.' },
]

// ── Arrow tuning ──────────────────────────────────────────────────────────────
const CONVERGE_CURVE = 0.55
const FANOUT_CURVE = 0.6
const FANOUT = [-65, -39, -13, 13, 39, 65]

const ARROW_GLOW = {
  filter:
    'drop-shadow(0 0 2px rgba(255,170,120,0.95)) drop-shadow(0 0 6px rgba(223,76,39,0.8)) drop-shadow(0 0 14px rgba(223,76,39,0.45))',
}
const ARROW_GLOW_STRONG = {
  filter:
    'drop-shadow(0 0 2px rgba(255,190,150,1)) drop-shadow(0 0 8px rgba(223,76,39,0.9)) drop-shadow(0 0 18px rgba(223,76,39,0.55))',
}
const FLOW_GRAD = 'url(#hf-flow-grad)'
const PULSE_COLOR = '#FFE6CC'
const PULSE_GLOW = {
  filter: 'drop-shadow(0 0 3px rgba(255,225,190,0.95)) drop-shadow(0 0 9px rgba(255,150,90,0.7))',
}
// ─────────────────────────────────────────────────────────────────────────────

function XarrowUpdater({ trigger }: { trigger: boolean }) {
  const update = useXarrow()
  useEffect(() => {
    const t1 = setTimeout(update, 100)
    const t2 = setTimeout(update, 700)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [trigger, update])
  return null
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function FlowRibbon(props: any) {
  return (
    <>
      <Xarrow {...props} />
      <Xarrow
        {...props}
        color={PULSE_COLOR}
        showHead={false}
        dashness={false}
        SVGcanvasStyle={PULSE_GLOW}
        zIndex={9}
        arrowBodyProps={{ className: 'hf-flow-pulse', strokeLinecap: 'round' }}
      />
    </>
  )
}

function AiCore({ size = 120, chipId }: { size?: number; chipId?: string }) {
  const box = size * 1.22
  const border = Math.max(3, size * 0.05)
  return (
    <div className="relative flex items-center justify-center" style={{ width: box, height: box }}>
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(223,76,39,0.16) 0%, transparent 62%)',
        }}
      />
      <div
        id={chipId}
        className="relative flex items-center justify-center"
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.24,
          border: `${border}px solid #DF4C27`,
          background: 'radial-gradient(ellipse at 50% 42%, #3a1336 0%, #1d0726 68%, #160320 100%)',
          boxShadow: '0 0 12px rgba(223,76,39,0.22), inset 0 0 16px rgba(0,0,0,0.45)',
        }}
      >
        <span
          className="font-display font-black text-[#DF4C27] leading-none"
          style={{ fontSize: size * 0.46 }}
        >
          Ai
        </span>
      </div>
      <span
        className="absolute material-symbols-rounded text-[#DF4C27] leading-none"
        style={{ top: '1%', right: '3%', fontSize: size * 0.17 }}
      >
        auto_awesome
      </span>
      <span
        className="absolute material-symbols-rounded text-[#DF4C27] leading-none"
        style={{ bottom: '3%', left: '3%', fontSize: size * 0.1 }}
      >
        auto_awesome
      </span>
    </div>
  )
}

export function HoldingFeatures() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    setIsDesktop(mq.matches)
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  return (
    <motion.section
      id="features"
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="relative py-8 md:py-14 px-6 md:px-12 min-h-[100dvh] lg:min-h-fit flex flex-col justify-center overflow-hidden"
    >
      {/* SVG gradient paint server */}
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <linearGradient id="hf-flow-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#DF4C27" />
            <stop offset="50%" stopColor="#F4915E" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
      </svg>

      <style>{`
        @keyframes hfFlowDash { to { stroke-dashoffset: -56; } }
        .hf-flow-pulse {
          stroke-dasharray: 8 20;
          stroke-linecap: round;
          animation: hfFlowDash 1s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .hf-flow-pulse { animation: none; }
        }
      `}</style>

      {/* Background */}
      <img
        src={landscape1}
        alt=""
        aria-hidden
        className="absolute inset-0 w-full h-full object-cover object-center blur-sm scale-110 select-none pointer-events-none"
        draggable={false}
      />
      <div className="absolute inset-0 bg-[#210366]/40 pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 75% 75% at center, transparent 40%, rgba(33,3,102,0.60) 80%, rgba(33,3,102,0.40) 100%)',
        }}
      />
      <div
        className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
        style={{ background: 'linear-gradient(to bottom, transparent, #210366)' }}
      />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 lg:px-8">
        {/* Section title — visible on all breakpoints */}
        <div className="text-center mb-8 md:mb-10">
          <h2 className="font-display font-black text-3xl md:text-4xl text-[#F3F2F3] leading-tight">
            What's <span className="text-[#DF4C27]">coming soon</span>
          </h2>
        </div>

        {/* Mobile/tablet heading — hidden on desktop */}
        <div className="text-center mb-10 md:mb-14 lg:hidden">
          <h2 className="font-display font-black text-3xl md:text-4xl text-[#F3F2F3] leading-tight">
            All Sports.
            <br />
            One Profile.
            <br />
            One Record.
            <br />
            <span className="text-[#DF4C27]">One Identity.</span>
          </h2>
          <p className="text-[#CACAC9] text-sm leading-relaxed mt-4 max-w-sm mx-auto">
            Every result, credential, and adventure — verified and unified in a single athlete
            profile.
          </p>
        </div>

        <Xwrapper>
          <XarrowUpdater trigger={inView} />

          {/* ── MOBILE layout (vertical: cards → core → phone) ── */}
          <div className="lg:hidden flex flex-col items-center">
            <div className="grid grid-cols-3 gap-2 w-full max-w-[340px]">
              {features.map(({ icon, label }, i) => (
                <motion.div
                  key={label}
                  id={`hf-mob-pill-${i}`}
                  initial={{ opacity: 0, y: -10 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.35, delay: 0.05 + i * 0.06, ease: 'easeOut' }}
                  className="relative z-20 flex flex-col items-center text-center gap-1 rounded-xl bg-[#010101]/[0.40] backdrop-blur-md border border-white/10 px-1.5 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_6px_16px_rgba(0,0,0,0.35)]"
                >
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.08] border border-white/10">
                    <span className="material-symbols-outlined text-[#DF4C27] text-lg leading-none">
                      {icon}
                    </span>
                  </div>
                  <span className="text-[#F3F2F3] text-[9px] font-bold leading-tight">{label}</span>
                </motion.div>
              ))}
            </div>

            <div className="h-14" />

            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: 0.45, ease: 'easeOut' }}
              className="relative"
            >
              <AiCore size={80} chipId="hf-mob-core" />
              <img
                src={flinkiLogo}
                alt="Flinki"
                className="absolute left-full top-1/2 -translate-y-1/2 ml-1 h-5 select-none"
                draggable={false}
              />
            </motion.div>

            <div className="h-10" />

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.55, ease: 'easeOut' }}
              className="relative w-full max-w-[230px]"
            >
              <div
                id="hf-mob-phone"
                className="absolute top-[8%] left-1/2 w-1 h-1 -translate-x-1/2 z-10"
                aria-hidden
              />
              <img
                src={profileMockup}
                alt="Flinki athlete profile"
                className="w-full select-none"
                style={{
                  filter:
                    'drop-shadow(0 20px 30px rgba(223,76,39,0.25)) drop-shadow(0 0 16px rgba(223,76,39,0.08))',
                }}
                draggable={false}
                loading="lazy"
              />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.65, ease: 'easeOut' }}
              className="font-display font-black text-[1.4rem] text-[#F3F2F3] leading-tight text-center mt-8 max-w-[260px]"
            >
              The world's first <span className="text-[#DF4C27]">AI-powered</span> identity engine
              for sports and adventure
            </motion.p>
          </div>

          {/* ── DESKTOP layout (horizontal: text → cards → core → phone → tagline) ── */}
          <div className="hidden lg:flex items-center justify-center gap-0">
            {/* LEFT text column */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.05, ease: 'easeOut' }}
              className="flex-shrink-0 mr-6 xl:mr-10 max-w-[180px] xl:max-w-[210px]"
            >
              <h2 className="font-display font-black text-2xl xl:text-3xl text-[#F3F2F3] leading-tight">
                All Sports.
                <br />
                One Profile.
                <br />
                One Record.
                <br />
                <span className="text-[#DF4C27]">One Identity.</span>
              </h2>
              <p className="text-[#CACAC9] text-xs leading-relaxed mt-4">
                Your achievements are fragmented across race platforms, wearable data, event
                photography, qualifications and club records.
              </p>
              <p className="text-[#CACAC9] text-xs leading-relaxed mt-3">
                <strong className="font-semibold text-[#F3F2F3]">Flinki</strong> brings them
                together into one verified profile built for real-world outcomes.
              </p>
            </motion.div>

            {/* Feature cards + spacer */}
            <div className="relative flex items-center flex-shrink-0">
              <div className="flex flex-col gap-2.5 flex-shrink-0">
                {features.map(({ icon, label, desc }, i) => (
                  <motion.div
                    key={label}
                    id={`hf-pill-${i}`}
                    initial={{ opacity: 0, x: -16 }}
                    animate={inView ? { opacity: 1, x: 0 } : {}}
                    transition={{ duration: 0.4, delay: 0.05 + i * 0.06, ease: 'easeOut' }}
                    className="flex items-center gap-3 w-[210px] xl:w-[240px] rounded-2xl bg-[#010101]/[0.40] backdrop-blur-lg border border-white/10 px-3 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_10px_28px_rgba(0,0,0,0.4)]"
                  >
                    <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.08] border border-white/10 flex-shrink-0 shadow-[inset_0_0_10px_rgba(223,76,39,0.15)]">
                      <span className="material-symbols-outlined text-[#DF4C27] text-xl leading-none">
                        {icon}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[#F3F2F3] text-sm font-bold leading-tight">{label}</p>
                      <p className="text-[#CACAC9] text-[10.5px] leading-snug mt-0.5">{desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="w-14 xl:w-16 flex-shrink-0" />
            </div>

            {/* AiCore + logo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: 0.35, ease: 'easeOut' }}
              className="flex flex-col items-center gap-3 flex-shrink-0 mx-2"
            >
              <img src={flinkiLogo} alt="Flinki" className="h-10 select-none" draggable={false} />
              <AiCore size={128} chipId="hf-core" />
            </motion.div>

            {/* Fan-out spacer */}
            <div className="w-16 xl:w-20 flex-shrink-0" />

            {/* Phone mockup */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.45, ease: 'easeOut' }}
              className="relative flex-shrink-0"
            >
              <div
                id="hf-phone"
                className="absolute left-[13.7%] top-1/2 w-1 h-1 -translate-y-1/2 z-10"
                aria-hidden
              />
              <img
                src={profileMockup}
                alt="Flinki athlete profile"
                className="relative h-[440px] xl:h-[540px] select-none"
                style={{
                  filter:
                    'drop-shadow(0 24px 40px rgba(223,76,39,0.30)) drop-shadow(0 0 20px rgba(223,76,39,0.08))',
                }}
                draggable={false}
                loading="lazy"
              />
            </motion.div>

            {/* Right tagline */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.55, ease: 'easeOut' }}
              className="flex-shrink-0 ml-4 xl:ml-6 max-w-[190px] xl:max-w-[210px]"
            >
              <p className="font-display font-black text-[1.5rem] xl:text-[1.7rem] text-[#F3F2F3] leading-tight">
                The world's first <span className="text-[#DF4C27]">AI-powered</span> identity engine
                for sports and adventure
              </p>
            </motion.div>
          </div>

          {/* Desktop ribbons: cards → core */}
          {isDesktop &&
            features.map((_, i) => (
              <FlowRibbon
                key={`hf-arrow-${i}`}
                start={`hf-pill-${i}`}
                end="hf-core"
                color={FLOW_GRAD}
                strokeWidth={2.6}
                showHead={false}
                startAnchor="right"
                endAnchor="left"
                path="smooth"
                curveness={CONVERGE_CURVE}
                zIndex={8}
                SVGcanvasStyle={ARROW_GLOW}
              />
            ))}

          {/* Desktop ribbons: core → phone (fan out) */}
          {isDesktop &&
            FANOUT.map((off, i) => (
              <FlowRibbon
                key={`hf-fan-${i}`}
                start="hf-core"
                end="hf-phone"
                color={FLOW_GRAD}
                strokeWidth={2.6}
                showHead={false}
                startAnchor="right"
                endAnchor={{ position: 'middle', offset: { y: off } }}
                path="smooth"
                curveness={FANOUT_CURVE}
                zIndex={8}
                SVGcanvasStyle={ARROW_GLOW}
              />
            ))}

          {/* Mobile ribbons: cards → core */}
          {!isDesktop &&
            features.map((_, i) => (
              <FlowRibbon
                key={`hf-mob-arrow-${i}`}
                start={`hf-mob-pill-${i}`}
                end="hf-mob-core"
                color={FLOW_GRAD}
                strokeWidth={2.1}
                showHead={false}
                startAnchor="bottom"
                endAnchor="top"
                path="smooth"
                curveness={CONVERGE_CURVE}
                zIndex={8}
                SVGcanvasStyle={ARROW_GLOW}
              />
            ))}

          {/* Mobile ribbon: core → phone */}
          {!isDesktop && (
            <FlowRibbon
              start="hf-mob-core"
              end="hf-mob-phone"
              color="#F4915E"
              strokeWidth={3}
              showHead={false}
              startAnchor="bottom"
              endAnchor="middle"
              path="smooth"
              curveness={0.8}
              zIndex={8}
              SVGcanvasStyle={ARROW_GLOW_STRONG}
            />
          )}
        </Xwrapper>
      </div>
    </motion.section>
  )
}
