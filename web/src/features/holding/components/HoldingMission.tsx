import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

const problems = [
  { text: 'Your races are on one platform.', icon: 'flag' },
  { text: 'Your photos are on another.', icon: 'photo_camera' },
  { text: 'Your training data is elsewhere.', icon: 'query_stats' },
  { text: 'Your achievements are offline.', icon: 'cloud_off' },
]

const COLS: string[][] = [
  ['/grid5.jpg', '/grid6.jpg', '/grid7.jpg', '/talamitam.jpg'],
  ['/grid1.jpg', '/grid2.jpg', '/grid3.jpg', '/grid4.jpg'],
  ['/grid8.jpeg', '/sam-morris-bg.jpg', '/grid14.jpg', '/grid13.jpg'],
  ['/grid9.jpeg', '/grid10.jpeg', '/grid11.jpg', '/grid12.jpg'],
]

const COL_DURATIONS = ['28s', '34s', '30s', '38s']

function PhotoGrid() {
  return (
    <div className="flex gap-[3px] h-full w-full overflow-hidden">
      {COLS.map((col, ci) => (
        <div key={ci} className="flex-1 overflow-hidden">
          <div
            className="photo-col-scroll flex flex-col gap-[3px]"
            style={{ animationDuration: COL_DURATIONS[ci] }}
          >
            {[...col, ...col].map((src, i) => (
              <img
                key={i}
                src={src}
                alt=""
                aria-hidden
                draggable={false}
                className="w-full object-cover flex-shrink-0 select-none"
                style={{ aspectRatio: '3/4' }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function HoldingMission() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <motion.section
      id="mission"
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="bg-[#210366] overflow-x-hidden"
    >
      {/* ── Mobile layout ── */}
      <div className="lg:hidden py-8 md:py-14 px-6 md:px-12 max-w-6xl mx-auto">
        <h2 className="font-display font-black text-4xl md:text-5xl text-[#F3F2F3] leading-tight">
          Sport is fragmented.
          <br />
          <span className="text-[#DF4C27]">Identity</span> shouldn't be.
        </h2>
        <p className="text-[#CACAC9] text-sm leading-relaxed mt-4 max-w-md">
          We're building the global identity layer for sport and adventure. One profile. One record.
          One identity that goes everywhere with you.
        </p>

        <div className="h-[260px] sm:h-[320px] mt-6 rounded-2xl overflow-hidden">
          <PhotoGrid />
        </div>

        <div className="flex flex-col mt-6 gap-0 border border-[#CACAC9]/20 rounded-xl overflow-hidden">
          {problems.map(problem => (
            <div
              key={problem.text}
              className="flex items-center gap-3 px-4 py-3 border-b border-[#CACAC9]/20 last:border-0"
            >
              <span className="material-symbols-outlined text-[#CACAC9]/60 text-lg leading-none flex-shrink-0">
                {problem.icon}
              </span>
              <span className="text-[#CACAC9] text-sm">{problem.text}</span>
            </div>
          ))}
        </div>

        <div className="mt-5">
          <p className="text-[#F3F2F3] font-semibold text-base">Flinki brings it all together.</p>
          <p className="text-[#CACAC9] text-sm mt-1">
            One identity for <span className="text-[#DF4C27] font-semibold">everything</span> you've
            achieved.
          </p>
        </div>
      </div>

      {/* ── Desktop layout — grid bleeds left, text has its own padding ── */}
      <div className="hidden lg:grid grid-cols-2 h-[52rem]">
        {/* Left — photo grid fills the full column, no padding */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="overflow-hidden"
        >
          <PhotoGrid />
        </motion.div>

        {/* Right — text content with its own padding */}
        <div className="flex items-center py-14 px-12 xl:px-16">
          <div className="relative z-10 max-w-lg">
            <h2 className="font-display font-black text-4xl md:text-6xl text-[#F3F2F3] leading-tight">
              Sport is fragmented.
              <br />
              <span className="text-[#DF4C27]">Identity</span> shouldn't be.
            </h2>
            <p className="text-[#CACAC9] text-base leading-relaxed mt-6 max-w-md">
              We're building the global identity layer for sport and adventure. One profile. One
              record. One identity that goes everywhere with you.
            </p>

            <div className="flex flex-col mt-8 gap-0 border border-[#CACAC9]/20 rounded-xl overflow-hidden">
              {problems.map(problem => (
                <div
                  key={problem.text}
                  className="flex items-center gap-3 px-4 py-3 border-b border-[#CACAC9]/20 last:border-0"
                >
                  <span className="material-symbols-outlined text-[#CACAC9]/60 text-lg leading-none flex-shrink-0">
                    {problem.icon}
                  </span>
                  <span className="text-[#CACAC9] text-sm">{problem.text}</span>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <p className="text-[#F3F2F3] font-semibold text-base">
                Flinki brings it all together.
              </p>
              <p className="text-[#CACAC9] text-md mt-1">
                One identity for <span className="text-[#DF4C27] font-semibold">everything</span>{' '}
                you've achieved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
