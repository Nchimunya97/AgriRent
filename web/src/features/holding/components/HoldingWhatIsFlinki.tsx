import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
const garminClear = '/sync-garmin-device.png'

const pillars = [
  {
    icon: 'flag',
    title: 'Captured',
    description: 'Every race, challenge,\nadventure and qualification.',
    iconBg: 'bg-[#DF4C27]',
  },
  {
    icon: 'verified_user',
    title: 'Verified',
    description: 'Built on trusted activity\nand performance data.',
    iconBg: 'bg-emerald-600',
  },
  {
    icon: 'upload_file',
    title: 'Useful',
    description: 'Exportable profiles,\nCVs and timelines.',
    iconBg: 'bg-[#210366]',
  },
  {
    icon: 'all_inclusive',
    title: 'Permanent',
    description: 'A record that\ngrows for life.',
    iconBg: 'bg-[#4355A5]',
  },
]

const pills = [
  { icon: 'emoji_events', label: 'Permanent Record' },
  { icon: 'verified', label: 'Verified Achievements' },
  { icon: 'people', label: 'Active Community' },
  { icon: 'watch', label: 'Smart Watch Connected' },
]

export function HoldingWhatIsFlinki() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="bg-white py-14 md:py-16 px-6 md:px-10 lg:px-12 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        <h2 className="font-display font-black text-3xl md:text-4xl lg:text-5xl text-[#210366] text-center mb-10 md:mb-14 lg:mb-16">
          What is <span className="text-[#DF4C27]">Flinki?</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 md:gap-12 lg:gap-16 items-center text-center lg:text-left">
          {/* Left column */}
          <div>
            <p className="font-display font-semibold text-lg md:text-xl text-[#210366] leading-snug">
              The world's first <span className="text-[#DF4C27]">AI-powered</span> identity engine
              for sports and adventure
            </p>

            {/* Sync-device image — mobile only */}
            <img
              src={garminClear}
              alt="Flinki synced across phone, tablet and watch"
              className="md:hidden w-full mt-6 drop-shadow-[0_12px_32px_rgba(33,3,102,0.18)] select-none"
              draggable={false}
              loading="lazy"
            />

            {/* Pillars — mobile only, 2×2 grid */}
            <div className="md:hidden grid grid-cols-2 gap-3 mt-6">
              {pillars.map(pillar => (
                <div
                  key={pillar.title}
                  className="flex items-start gap-2.5 bg-[#F3F2F3] border border-[#CACAC9]/30 rounded-xl p-3"
                >
                  <div
                    className={`w-8 h-8 rounded-lg ${pillar.iconBg} flex items-center justify-center flex-shrink-0 mt-0.5`}
                  >
                    <span className="material-symbols-rounded text-white text-sm leading-none">
                      {pillar.icon}
                    </span>
                  </div>
                  <div>
                    <p className="font-display font-bold text-[#210366] text-xs leading-tight">
                      {pillar.title}
                    </p>
                    <p className="text-[#4355A5] text-[10px] leading-relaxed mt-0.5 whitespace-pre-line">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-[#4355A5] text-sm text-center lg:text-left leading-relaxed mt-6">
              <p>
                You've done the hard things.
                <br />
                Where are they recorded?
              </p>
              <p className="mt-3">
                Every race, adventure, qualification, challenge and achievement is often scattered
                across apps, photo galleries, emails and forgotten folders.
              </p>
              <p className="mt-3">
                <strong className="font-semibold text-[#210366]">Flinki</strong> brings them
                together into one permanent record — helping you capture what you've done, verify
                it, showcase it and use it in the real world.
              </p>
            </div>

            {/* Pills */}
            <div className="flex flex-wrap gap-2 mt-8 justify-center lg:justify-start">
              {pills.map(({ icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2 bg-[#F3F2F3] border border-[#CACAC9]/50 rounded-full px-4 py-2 text-[#210366] text-xs font-semibold min-h-[44px] hover:border-[#DF4C27]/40 hover:bg-[#DF4C27]/10 transition-colors"
                >
                  <span className="material-symbols-outlined text-[#DF4C27] text-sm leading-none">
                    {icon}
                  </span>
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* Sync-device image — desktop, third column */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' }}
            className="hidden md:flex relative z-10 flex-col items-center md:col-span-2 lg:col-span-1 lg:order-3 overflow-visible"
          >
            <img
              src={garminClear}
              alt="Flinki synced across phone, tablet and watch"
              className="w-full md:max-w-sm lg:max-w-none lg:w-[220%] xl:w-[270%] xl:-mr-[3rem] drop-shadow-[0_12px_32px_rgba(33,3,102,0.18)] select-none"
              draggable={false}
              loading="lazy"
            />
            <div className="flex items-center gap-1.5 mt-3">
              <span className="material-symbols-outlined text-[#DF4C27] text-sm leading-none">
                sync
              </span>
              <p className="text-[#CACAC9] text-xs text-center">
                Synced across phone, tablet, computer & watch
              </p>
            </div>
          </motion.div>

          {/* 4 pillars — tablet & desktop, second column */}
          <div className="hidden md:flex flex-col gap-5 lg:order-2">
            {pillars.map((pillar, i) => (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, x: -20 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.4, delay: i * 0.1, ease: 'easeOut' }}
                className="group flex items-start gap-4 p-4"
              >
                <div
                  className={`w-11 h-11 rounded-xl ${pillar.iconBg} flex items-center justify-center flex-shrink-0 group-hover:-translate-y-0.5 transition-transform duration-200`}
                >
                  <span className="material-symbols-rounded text-white text-xl leading-none">
                    {pillar.icon}
                  </span>
                </div>
                <div>
                  <p className="font-display font-bold text-[#210366] text-base">{pillar.title}</p>
                  <p className="text-[#4355A5] text-sm mt-0.5 whitespace-pre-line leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  )
}
