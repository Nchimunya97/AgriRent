import { LegalPageLayout, LegalSection } from '../components/LegalPageLayout'

export function PrivacyPolicy() {
  return (
    <LegalPageLayout title="Privacy Policy" updated="31 August 2026">
      <LegalSection heading="1. Who we are">
        <p>
          AgriRent ("we", "us") operates a marketplace connecting farm equipment owners with
          renters across Zambia. This policy explains what information we collect through the
          AgriRent app, why we collect it, and how it's stored and used.
        </p>
      </LegalSection>

      <LegalSection heading="2. Information we collect">
        <p>
          <strong>Account information:</strong> when you sign up (via Google, email/password, or
          phone number), we collect your name, email address or phone number, and a profile
          photo if you provide one.
        </p>
        <p>
          <strong>Profile details:</strong> province and district, and your role (renter, owner,
          or both).
        </p>
        <p>
          <strong>Equipment listings:</strong> if you list equipment, we store the details you
          provide — photos, specifications, pricing, location, and ownership/insurance documents
          you upload for verification purposes.
        </p>
        <p>
          <strong>Bookings and messages:</strong> booking details (dates, pricing, status) and
          messages you send to other users through the in-app chat.
        </p>
        <p>
          <strong>Location:</strong> the district/province you or your equipment is registered
          in is used to show an approximate map location — we do not track precise real-time
          GPS location.
        </p>
      </LegalSection>

      <LegalSection heading="3. How we use your information">
        <p>
          To operate the marketplace: matching renters with equipment, processing booking
          requests, enabling messaging between renters and owners, and showing you relevant
          listings near you.
        </p>
        <p>
          To verify listings and accounts, including reviewing ownership/insurance documents
          before a listing or account is marked verified.
        </p>
        <p>To send you booking-related notifications (requests, confirmations, messages).</p>
      </LegalSection>

      <LegalSection heading="4. Where your data is stored">
        <p>
          AgriRent is built on Google Firebase (Authentication, Firestore, and Cloud Storage) and
          uses Google Maps Platform to display equipment locations. Your data is stored and
          processed on Google Cloud infrastructure, subject to Google's own security and privacy
          practices.
        </p>
      </LegalSection>

      <LegalSection heading="5. Payments">
        <p>
          AgriRent does not currently process payments directly through the app. Rental payments
          are arranged directly between renters and owners (for example, via mobile money), and
          the app is used to record that a payment has been marked as received. We do not
          collect or store card numbers, mobile money PINs, or other payment credentials.
        </p>
      </LegalSection>

      <LegalSection heading="6. Who can see your information">
        <p>
          Your name, profile photo, rating, and general location (district/province) are visible
          to other users when you list equipment or interact with a booking. Your email and
          phone number are not shown publicly — other users reach you through in-app messaging.
        </p>
        <p>
          We do not sell your personal information to third parties.
        </p>
      </LegalSection>

      <LegalSection heading="7. Your rights">
        <p>
          You can review and update your profile information at any time from your account
          settings. To request deletion of your account and associated data, contact us using
          the details on the Support page.
        </p>
      </LegalSection>

      <LegalSection heading="8. Changes to this policy">
        <p>
          We may update this policy as AgriRent's features change. We'll update the "Last
          updated" date above when we do.
        </p>
      </LegalSection>

      <LegalSection heading="9. Contact us">
        <p>Questions about this policy? Reach out via the Support page.</p>
      </LegalSection>
    </LegalPageLayout>
  )
}
