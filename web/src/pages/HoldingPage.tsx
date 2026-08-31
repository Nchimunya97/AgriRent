import { useEffect } from 'react'
import { HoldingNav } from '../features/holding/components/HoldingNav'
import { HoldingHero } from '../features/holding/components/HoldingHero'
import { HoldingTrust } from '../features/holding/components/HoldingTrust'
import { HoldingWhatIsFlinki } from '../features/holding/components/HoldingWhatIsFlinki'
import { HoldingFeatures } from '../features/holding/components/HoldingFeatures'
import { HoldingJourney } from '../features/holding/components/HoldingJourney'
import { HoldingMission } from '../features/holding/components/HoldingMission'
import { HoldingCTA } from '../features/holding/components/HoldingCTA'
import { HoldingFooter } from '../features/holding/components/HoldingFooter'

export function HoldingPage() {
  useEffect(() => {
    document.title = 'Flinki 2.0 — Coming Soon'
    const prev = document.documentElement.style.backgroundColor
    document.documentElement.style.backgroundColor = '#0D0A2C'
    return () => {
      document.title = 'Flinki'
      document.documentElement.style.backgroundColor = prev
    }
  }, [])

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0D0A2C]">
      <HoldingNav />
      <HoldingHero />
      <HoldingTrust />
      <HoldingWhatIsFlinki />
      <HoldingFeatures />
      <HoldingJourney />
      <HoldingMission />
      <HoldingCTA />
      <HoldingFooter />
    </div>
  )
}
