interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  light?: boolean
}

const sizes = { sm: 'w-4 h-4 border-2', md: 'w-6 h-6 border-2', lg: 'w-10 h-10 border-[3px]' }

export function Spinner({ size = 'md', light = false }: SpinnerProps) {
  const color = light
    ? 'border-white/40 border-t-white'
    : 'border-agri-green/20 border-t-agri-green'
  return <div className={`${sizes[size]} ${color} rounded-full animate-spin shrink-0`} />
}

export function PageLoader() {
  return (
    <div className="min-h-screen bg-agri-canvas flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Spinner size="lg" />
        <p className="text-[13px] text-agri-text-muted font-medium">Loading…</p>
      </div>
    </div>
  )
}

export function CardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-agri-card-border overflow-hidden animate-pulse">
      <div className="h-[170px] bg-agri-card-border/50" />
      <div className="p-4 space-y-2.5">
        <div className="h-4 bg-agri-card-border/50 rounded-lg w-3/4" />
        <div className="h-3 bg-agri-card-border/40 rounded-lg w-1/2" />
        <div className="flex justify-between items-center pt-1">
          <div className="h-5 bg-agri-card-border/50 rounded-lg w-1/3" />
          <div className="h-3 bg-agri-card-border/40 rounded-lg w-1/4" />
        </div>
      </div>
    </div>
  )
}
