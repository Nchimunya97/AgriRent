import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const scrollTo = (id: string) => {
  const el = document.getElementById(id)
  if (!el) return
  const offset = 80
  const y = el.getBoundingClientRect().top + window.scrollY - offset
  window.scrollTo({ top: y, behavior: 'smooth' })
}

export function HoldingNav() {
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [hoverReveal, setHoverReveal] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuVisible, setMenuVisible] = useState(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastScrollY = useRef(0)

  const openMenu = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setMenuOpen(true)
    requestAnimationFrame(() => setMenuVisible(true))
  }

  const closeMenu = (delayMs = 200) => {
    setMenuVisible(false)
    closeTimer.current = setTimeout(() => setMenuOpen(false), delayMs)
  }

  const toggleMenu = () => (menuOpen ? closeMenu() : openMenu())

  useEffect(() => {
    const heading = document.getElementById('hero-heading')
    if (heading) {
      const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting), {
        threshold: 0,
        rootMargin: '-64px 0px 0px 0px',
      })
      observer.observe(heading)
      return () => observer.disconnect()
    }
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY
      const delta = currentY - lastScrollY.current
      if (currentY > 80) {
        if (delta > 6) {
          setHidden(true)
          if (menuOpen) closeMenu(0)
        } else if (delta < -6) {
          setHidden(false)
        }
      } else {
        setHidden(false)
      }
      lastScrollY.current = currentY
    }
    const handleMouseMove = (e: MouseEvent) => {
      setHoverReveal(e.clientY <= 80)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [menuOpen])

  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current)
    },
    []
  )

  const isVisible = !hidden || hoverReveal

  return (
    <div
      className={[
        'fixed top-0 left-0 right-0 z-[100]',
        'transition-transform duration-300 ease-in-out will-change-transform',
        isVisible ? 'translate-y-0' : '-translate-y-full',
      ].join(' ')}
    >
      <nav
        className={[
          'w-full h-16 flex items-center justify-between px-6 md:px-12',
          'transition-all duration-300 ease-in-out',
          scrolled
            ? 'bg-[#210366]/90 backdrop-blur-md border-b border-[#CACAC9]/20 shadow-[0_4px_24px_rgba(0,0,0,0.5)]'
            : 'bg-transparent',
        ].join(' ')}
      >
        <a href="#" aria-label="Go to Landing Page">
          <img
            src="/flinki-logo-dark.png"
            alt="Flinki"
            className="h-7 w-auto flex-shrink-0"
            draggable={false}
          />
        </a>

        <div className="hidden md:flex items-center gap-8">
          {[
            { label: 'Features', id: 'features' },
            { label: 'Journey', id: 'journey' },
            { label: 'Mission', id: 'mission' },
          ].map(({ label, id }) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="text-[#F3F2F3] hover:text-[#F3F2F3] transition-colors duration-200 text-sm min-h-[44px] px-1"
            >
              {label}
            </button>
          ))}
        </div>

        {/* Desktop: two buttons */}
        <div className="hidden sm:flex items-center gap-2">
          <button
            onClick={() => navigate('/join')}
            className={`border border-[#DF4C27]/40 text-[#DF4C27] rounded-full px-5 py-2 text-sm font-display font-bold uppercase tracking-[0.05em] active:scale-95 transition-all min-h-[44px] ${scrolled ? 'bg-transparent hover:bg-white/10' : 'bg-[#F3F2F3]/60 backdrop-blur-sm hover:bg-[#F3F2F3]/90'}`}
          >
            Join the Team
          </button>
          <button
            onClick={() => scrollTo('waitlist')}
            className="bg-[#DF4C27] text-[#F3F2F3] rounded-full px-5 py-2 text-sm font-display font-bold uppercase tracking-[0.05em] hover:bg-[#C94220] active:scale-95 transition-all min-h-[44px]"
          >
            Join Waitlist
          </button>
        </div>

        {/* Mobile: single orange button + hamburger */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            onClick={() => scrollTo('waitlist')}
            className="bg-[#DF4C27] text-[#F3F2F3] rounded-full px-4 py-2 text-sm font-display font-bold min-h-[44px] active:scale-95 transition-all"
          >
            Join
          </button>
          <button
            onClick={toggleMenu}
            className="p-2 text-[#F3F2F3] min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Toggle menu"
          >
            <span className="material-symbols-outlined text-xl leading-none">
              {menuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div
          className={[
            'md:hidden w-full bg-[#010101]/95 backdrop-blur-md border-t border-[#CACAC9]/20 px-6 py-3 flex flex-col gap-1',
            'transition-all duration-200 ease-in-out origin-top',
            menuVisible ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-95',
          ].join(' ')}
        >
          {[
            { label: 'Features', id: 'features' },
            { label: 'Journey', id: 'journey' },
            { label: 'Mission', id: 'mission' },
          ].map(({ label, id }) => (
            <button
              key={id}
              onClick={() => {
                scrollTo(id)
                closeMenu()
              }}
              className="text-[#F3F2F3] text-sm py-3 text-left min-h-[44px] transition-colors"
            >
              {label}
            </button>
          ))}
          <div className="border-t border-[#CACAC9]/10 pt-2 mt-1 flex flex-col gap-2">
            <button
              onClick={() => {
                scrollTo('waitlist')
                closeMenu()
              }}
              className="text-[#F3F2F3] font-display font-bold text-sm py-2 text-left min-h-[44px]"
            >
              Join Waitlist
            </button>
            <button
              onClick={() => {
                closeMenu()
                setTimeout(() => navigate('/join'), 200)
              }}
              className="text-[#DF4C27] font-display font-bold text-sm py-2 text-left min-h-[44px] uppercase tracking-[0.06em]"
            >
              Join the Team
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
