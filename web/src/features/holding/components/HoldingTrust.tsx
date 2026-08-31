import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

const stats = [
  { icon: 'person', stat: '2,700+', sub: 'Users' },
  { icon: 'watch', stat: 'Groups & Clubs', sub: 'Community' },
  { icon: 'event', stat: 'Event', sub: 'Partnerships' },
  { icon: 'school', stat: 'Schools', sub: 'Onboarding' },
  { icon: 'trending_up', stat: 'Growing', sub: 'Organically' },
]

export function HoldingTrust() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="bg-[#210366] py-14 md:py-20 px-6 md:px-10 lg:px-12 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        {/* Hero stat */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 lg:gap-16 items-end">
          <div>
            <p className="text-[#CACAC9]/60 text-xs uppercase tracking-widest font-semibold mb-3">
              Built with our first
            </p>
            <p
              className="font-display font-black leading-none text-[#F3F2F3]
                          text-[5rem] sm:text-[7rem] md:text-[9rem] lg:text-[11rem] xl:text-[13rem]
                          -ml-1 select-none"
            >
              2,700+
            </p>
            <p className="font-display font-semibold text-[#F3F2F3] text-xl -mt-2 select-none">
              users
            </p>
          </div>

          <div className="lg:pb-8 max-w-sm lg:max-w-xs xl:max-w-sm">
            <p className="text-[#F3F2F3] font-display font-semibold text-lg md:text-xl leading-snug">
              Thank you to every athlete, adventurer and early adopter who helped shape Flinki.
            </p>
            <p className="text-[#CACAC9]/60 text-sm leading-relaxed mt-3">
              You helped us prove something important: People want one place to own their sporting
              identity.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-[#CACAC9]/20 mt-10 md:mt-14" />

        {/* Stats strip */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-6 py-8 md:py-10">
          {stats.map(({ icon, stat, sub }, i) => (
            <motion.div
              key={stat}
              initial={{ opacity: 0, y: 10 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: 0.2 + i * 0.08, ease: 'easeOut' }}
              className="flex flex-col items-center gap-2 text-center"
            >
              <span className="material-symbols-outlined text-[#DF4C27] text-2xl leading-none">
                {icon}
              </span>
              <p className="text-[#F3F2F3] font-semibold text-sm leading-tight">{stat}</p>
              <p className="text-[#CACAC9]/60 text-xs">{sub}</p>
            </motion.div>
          ))}
        </div>

        {/* Divider */}
        <div className="h-px bg-[#CACAC9]/20" />

        {/* Security bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-8 md:pt-10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-[#22c55e]/10 border border-[#22c55e]/25 flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-[#22c55e] text-lg leading-none">
                verified_user
              </span>
            </div>
            <div>
              <p className="text-[#F3F2F3] font-semibold text-sm">Your data is safe.</p>
              <p className="text-[#CACAC9]/60 text-xs leading-relaxed mt-0.5 max-w-sm">
                Your profile and achievements are secure. They will transfer seamlessly into Flinki
                2.0 when we launch.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-[#5ae28c]/10 border border-[#22c55e]/30 text-[#22c55e] rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider whitespace-nowrap flex-shrink-0">
            SECURE & READY
            <span className="material-symbols-outlined text-sm leading-none">check_circle</span>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
