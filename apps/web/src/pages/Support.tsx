import { LegalPageLayout, LegalSection } from '../components/LegalPageLayout'

const FAQS: [string, string][] = [
  [
    'How does booking equipment work?',
    'Search or browse listings, open one you like, pick a start date and duration, and send a booking request. The owner then accepts or declines it — nothing is confirmed until they accept.',
  ],
  [
    'How do I list my own equipment?',
    'Sign in, go to your Owner Dashboard, and choose "Add Equipment." You\'ll need photos, basic specs, pricing, and an ownership + insurance document for verification.',
  ],
  [
    'How does payment work?',
    "AgriRent doesn't process payment in-app yet. You arrange payment directly with the other party (for example, via mobile money), and the owner marks the booking as paid once they've received it.",
  ],
  [
    'What if the equipment isn’t as described, or a payment issue comes up?',
    'Message the other party directly from the booking page first — most issues are fastest to resolve that way. AgriRent is a platform connecting owners and renters, not a party to the rental agreement itself.',
  ],
  [
    'How do I cancel a booking?',
    'Open the booking from "My Bookings" and use the Cancel button — available before the equipment has been picked up.',
  ],
  [
    'What does the green "Verified" badge mean?',
    "It means an admin has reviewed and confirmed that user's account. It's not a guarantee about any specific listing's condition.",
  ],
]

export function Support() {
  return (
    <LegalPageLayout title="Support" updated="31 August 2026">
      <LegalSection heading="Frequently asked questions">
        <div className="space-y-5">
          {FAQS.map(([q, a]) => (
            <div key={q}>
              <p className="font-semibold text-agri-text-primary mb-1">{q}</p>
              <p>{a}</p>
            </div>
          ))}
        </div>
      </LegalSection>

      <LegalSection heading="Still need help?">
        <p>
          For anything else, email us at{' '}
          <a href="mailto:support@agrirent.app" className="text-agri-green font-semibold">
            support@agrirent.app
          </a>
          . If your question is about a specific booking or listing, messaging the other party
          directly from that booking is usually the fastest way to sort it out.
        </p>
      </LegalSection>
    </LegalPageLayout>
  )
}
