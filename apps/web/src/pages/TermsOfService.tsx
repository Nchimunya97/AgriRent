import { LegalPageLayout, LegalSection } from '../components/LegalPageLayout'

export function TermsOfService() {
  return (
    <LegalPageLayout title="Terms of Service" updated="31 August 2026">
      <LegalSection heading="1. Acceptance of these terms">
        <p>
          By creating an account or using AgriRent, you agree to these terms. If you don't agree
          to them, please don't use the app.
        </p>
      </LegalSection>

      <LegalSection heading="2. What AgriRent is">
        <p>
          AgriRent is a marketplace platform that connects farm equipment owners with people
          looking to rent equipment. AgriRent facilitates the connection, booking request, and
          messaging between the two parties — <strong>the rental agreement itself is between the
          equipment owner and the renter</strong>, not with AgriRent.
        </p>
      </LegalSection>

      <LegalSection heading="3. Accounts">
        <p>
          You're responsible for the accuracy of the information on your account and for keeping
          your account secure. You must be able to enter a legally binding agreement to rent or
          list equipment (for example, on your own behalf or your registered business/farm).
        </p>
      </LegalSection>

      <LegalSection heading="4. Listing equipment">
        <p>
          If you list equipment, you confirm that you own it or are authorized to rent it out,
          that the listing (description, photos, condition, pricing) is accurate, and that any
          ownership or insurance documents you upload are genuine.
        </p>
        <p>
          AgriRent may remove listings or restrict accounts that we reasonably believe contain
          false, misleading, or fraudulent information.
        </p>
      </LegalSection>

      <LegalSection heading="5. Bookings">
        <p>
          A booking request does not confirm a rental — the owner must accept it first. Once
          accepted, both parties are expected to honor the agreed dates, price, and condition of
          the equipment. Owners are responsible for marking equipment as picked up and returned
          in the app so bookings reflect their real status.
        </p>
      </LegalSection>

      <LegalSection heading="6. Payments">
        <p>
          AgriRent does not currently process payments on your behalf. Payment (for example, via
          mobile money) is arranged directly between the renter and owner. The "paid" status
          shown in the app is the owner's own confirmation that payment was received outside the
          app, not a guarantee or escrow service provided by AgriRent.
        </p>
      </LegalSection>

      <LegalSection heading="7. Cancellations">
        <p>
          Renters can cancel a request or a confirmed booking before pickup from the booking
          detail page. Owners can decline a pending request. AgriRent does not currently enforce
          a cancellation fee or penalty policy — any compensation for a late cancellation is a
          matter between the renter and owner.
        </p>
      </LegalSection>

      <LegalSection heading="8. Condition, safety, and liability">
        <p>
          Owners are responsible for the safety and working condition of equipment they list.
          Renters are responsible for operating equipment safely and returning it in the
          condition it was received, normal wear excepted. AgriRent is not a party to the rental
          agreement and is not liable for damage, injury, loss, or disputes arising from the use
          of rented equipment — these are matters between the owner and the renter.
        </p>
      </LegalSection>

      <LegalSection heading="9. Prohibited conduct">
        <p>
          Don't use AgriRent to list equipment you don't have the right to rent out, to harass or
          defraud other users, to circumvent the platform to avoid its terms, or to post false
          reviews.
        </p>
      </LegalSection>

      <LegalSection heading="10. Account termination">
        <p>
          You can stop using AgriRent at any time. We may suspend or terminate accounts that
          violate these terms.
        </p>
      </LegalSection>

      <LegalSection heading="11. Changes to these terms">
        <p>
          We may update these terms as AgriRent evolves. Continued use of the app after a change
          means you accept the updated terms.
        </p>
      </LegalSection>

      <LegalSection heading="12. Governing law">
        <p>These terms are governed by the laws of Zambia.</p>
      </LegalSection>

      <LegalSection heading="13. Contact us">
        <p>Questions about these terms? Reach out via the Support page.</p>
      </LegalSection>
    </LegalPageLayout>
  )
}
