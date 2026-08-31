import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

const cards = [
  {
    photo: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=800&q=95',
    icon: 'people',
    title: 'Find your people',
    description: 'Connect with athletes who share your passion.',
  },
  {
    photo: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=800&q=95',
    icon: 'groups',
    title: 'Join groups',
    description: 'Train, share and grow together.',
  },
  {
    photo: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&q=95',
    icon: 'event',
    title: 'Find events',
    description: 'Discover races, challenges and experiences.',
  },
  {
    photo: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800&q=95',
    icon: 'public',
    title: 'Build community',
    description: 'Be part of a global network that inspires.',
  },
]

export function HoldingCommunity() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="bg-[#210366] py-8 md:py-14 px-6 md:px-12 min-h-[100dvh] lg:min-h-fit flex flex-col justify-center"
    >
      {/* CHANGED: items-center is now items-start */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,1fr)_minmax(0,2.5fr)] gap-8 xl:gap-16 items-start max-w-7xl mx-auto px-4 lg:px-8">
        <div className="pr-4">
          <h2 className="font-display font-black text-4xl md:text-5xl text-[#F3F2F3] leading-tight">
            Connection
            <br />
            through identity
          </h2>
          <p className="text-[#CACAC9] text-base leading-relaxed mt-5 max-w-xs">
            Your profile opens doors to the people, places and opportunities that matter.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cards.map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: i * 0.08, ease: 'easeOut' }}
              className="relative overflow-hidden rounded-2xl aspect-[3/4] sm:aspect-[3/4] md:aspect-[3/5]"
            >
              <img
                src={card.photo}
                alt={card.title}
                className="absolute inset-0 w-full h-full object-cover object-top"
                draggable={false}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <div className="w-9 h-9 rounded-full bg-[#210366] flex items-center justify-center mb-2">
                  <span className="material-symbols-outlined text-[#F3F2F3] text-lg leading-none">
                    {card.icon}
                  </span>
                </div>
                <p className="text-[#F3F2F3] font-display font-bold text-sm">{card.title}</p>
                <p className="text-[#CACAC9] text-xs mt-1 leading-tight">{card.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  )
}
