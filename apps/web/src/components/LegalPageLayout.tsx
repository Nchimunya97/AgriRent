import { Link } from 'react-router-dom'

export function LegalPageLayout({
  title,
  updated,
  children,
}: {
  title: string
  updated: string
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-agri-canvas">
      <header className="h-16 bg-white border-b border-agri-card-border flex items-center px-6">
        <Link to="/" className="flex items-center gap-2 no-underline">
          <div className="w-7 h-7 rounded-lg bg-agri-green flex items-center justify-center">
            <span className="text-white font-sora font-bold text-xs">AR</span>
          </div>
          <span className="font-sora font-bold text-agri-text-primary">AgriRent</span>
        </Link>
      </header>
      <div className="max-w-[720px] mx-auto px-6 py-12">
        <h1 className="font-sora font-extrabold text-[28px] text-agri-text-primary mb-1">
          {title}
        </h1>
        <p className="text-[13px] text-agri-text-muted mb-8">Last updated: {updated}</p>
        <div className="space-y-7">{children}</div>
        <div className="mt-10 pt-6 border-t border-agri-card-border">
          <Link to="/" className="text-[13px] font-semibold text-agri-green hover:underline">
            ← Back to AgriRent
          </Link>
        </div>
      </div>
    </div>
  )
}

export function LegalSection({
  heading,
  children,
}: {
  heading: string
  children: React.ReactNode
}) {
  return (
    <section>
      <h2 className="font-sora font-bold text-[16px] text-agri-text-primary mb-2">{heading}</h2>
      <div className="text-[14px] text-agri-text-secondary leading-relaxed space-y-2">
        {children}
      </div>
    </section>
  )
}
