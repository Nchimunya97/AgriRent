const scrollTo = (id: string) => {
  const el = document.getElementById(id)
  if (!el) return
  const offset = 80
  const y = el.getBoundingClientRect().top + window.scrollY - offset
  window.scrollTo({ top: y, behavior: 'smooth' })
}

export function HoldingFooter() {
  return (
    <footer className="bg-[#210366] pt-10 pb-6 px-6 md:px-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-10 max-w-6xl mx-auto text-center md:text-left">
        {/* Brand */}
        <div className="flex flex-col items-center md:items-start">
          <div className="flex items-center gap-3 mb-4">
            <img
              src="/flinki-logo-dark.png"
              alt="Flinki"
              className="h-8 w-auto"
              draggable={false}
            />
          </div>
          <p className="text-[#CACAC9]/60 text-xs leading-relaxed">
            The identity layer for sport and adventure.
          </p>
        </div>

        {/* Explore */}
        <div className="flex flex-col items-center md:items-start">
          <p className="text-[#CACAC9]/60 text-[10px] uppercase tracking-widest font-semibold mb-5">
            EXPLORE
          </p>
          {[
            { label: 'Features', id: 'features' },
            { label: 'Journey', id: 'journey' },
            { label: 'Mission', id: 'mission' },
          ].map(({ label, id }) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="text-[#CACAC9] hover:text-[#F3F2F3] transition-colors text-sm py-1 min-h-[44px]"
            >
              {label}
            </button>
          ))}
        </div>

        {/* Company */}
        <div className="flex flex-col items-center md:items-start">
          <p className="text-[#CACAC9]/60 text-[10px] uppercase tracking-widest font-semibold mb-5">
            COMPANY
          </p>
          {['About', 'Privacy', 'Terms'].map(link => (
            <a
              key={link}
              href="#"
              className="text-[#CACAC9] hover:text-[#F3F2F3] transition-colors text-sm py-1 min-h-[44px]"
            >
              {link}
            </a>
          ))}
        </div>

        {/* Connect */}
        <div className="flex flex-col items-center md:items-start">
          <p className="text-[#CACAC9]/60 text-[10px] uppercase tracking-widest font-semibold mb-5">
            CONNECT
          </p>
          <a
            href="https://mail.google.com/mail/u/0/?view=cm&fs=1&to=support@flinki.co"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#CACAC9] hover:text-[#F3F2F3] transition-colors text-sm py-1 cursor-pointer block"
          >
            support@flinki.co
          </a>
        </div>
      </div>

      <div className="border-t border-[#CACAC9]/20 mt-12 pt-6 max-w-6xl mx-auto text-center">
        <p className="text-[#CACAC9]/60 text-xs">© 2026 Flinki. All rights reserved.</p>
      </div>
    </footer>
  )
}
