import { motion } from 'framer-motion'

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

const featureIcons = [
  { icon: 'watch', label: 'Wearable data' },
  { icon: 'auto_awesome', label: 'AI profile building' },
  { icon: 'photo_library', label: 'Photos & media' },
  { icon: 'verified', label: 'Verified results' },
  { icon: 'description', label: 'Exportable CVs' },
  { icon: 'language', label: 'Universal identity' },
]

export function HoldingHero() {
  return (
    <section className="relative min-h-screen bg-[#210366] overflow-hidden">
      {/* Full-bleed background image */}
      <motion.img
        src="./holding1.jpeg"
        alt="Mountain athlete"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.2 }}
        className="absolute inset-0 w-full h-full object-cover object-center md:object-[15rem_0rem]"
        draggable={false}
      />

      {/* Mobile — light navy/purple tint only */}
      <div className="absolute inset-0 bg-[#210366]/60 md:hidden" />
      {/* Mobile — bottom gradient so text stays readable */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#210366]/70 via-[#210366]/20 to-transparent md:hidden" />

      {/* Desktop — left column gradient + bottom vignette */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#210366] from-[15%] via-[#210366]/40 via-[50%] to-transparent hidden md:block" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#210366]/50 via-transparent to-transparent hidden md:block" />

      {/* Content */}
      <div className="relative z-10 flex flex-col justify-center min-h-screen px-6 md:px-16 lg:px-20 py-16 pt-24 lg:pt-28 max-w-2xl">
        <h1 id="hero-heading">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="block font-display font-black text-5xl sm:text-6xl md:text-8xl text-[#F3F2F3] leading-none tracking-tight"
          >
            Flinki 2.0
          </motion.span>
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="block font-display font-black text-5xl sm:text-6xl md:text-8xl text-[#DF4C27] leading-none tracking-tight"
          >
            is coming.
          </motion.span>
        </h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="text-[#F3F2F3] text-lg md:text-xl leading-relaxed mt-6 max-w-lg"
        >
          The Global Identity Layer for Sport and Adventure
          <br />
          <br />
          <span className="block text-left font-bold">
            One Profile. One Record. <span className="text-[#DF4C27]">One Identity</span>
          </span>
        </motion.p>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-6 gap-y-3 mt-8">
          {featureIcons.map(({ icon, label }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 + i * 0.05 }}
              className="flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[#CACAC9] text-xl leading-none">
                {icon}
              </span>
              <span className="text-[#CACAC9] text-sm">{label}</span>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.75 }}
          className="flex flex-col sm:flex-row flex-wrap gap-4 mt-10"
        >
          <button
            onClick={() => scrollTo('waitlist')}
            className="w-full sm:w-auto bg-[#DF4C27] text-[#F3F2F3] rounded-full px-7 py-3.5 font-bold text-sm hover:bg-[#c73d1a] active:scale-95 transition-all flex items-center justify-center gap-2 min-h-[44px]"
          >
            JOIN THE WAITLIST
            {/* <span className="material-symbols-outlined text-lg leading-none">arrow_forward</span> */}
          </button>
          <button
            onClick={() => scrollTo('features')}
            className="w-full sm:w-auto border border-[#CACAC9]/50 text-[#F3F2F3] rounded-full px-7 py-3.5 font-semibold text-sm hover:bg-[#F3F2F3]/10 transition-all min-h-[44px]"
          >
            SEE WHAT'S COMING
          </button>
        </motion.div>
      </div>
    </section>
  )
}
