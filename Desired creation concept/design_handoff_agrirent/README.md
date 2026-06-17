# Handoff: AgriRent — Full Platform Design

## Overview

AgriRent is a peer-to-peer agricultural equipment rental platform for Indian farmers. Owners list tractors, harvesters, tillers and other machinery; renters find, book and track equipment nearby. The platform handles dynamic pricing, secure escrow payments, GPS tracking, digital handover, KYC verification, and owner earnings management.

---

## About the Design Files

`AgriRent.prototype.html` is a **high-fidelity interactive prototype** built in HTML. It is a **design reference** — it shows the intended look, layout, interactions, and data flows. It is **not production code** and should not be shipped directly.

Your task as the developer is to **recreate these designs in your chosen backend/frontend stack**, matching the visual design, component structure, and interaction patterns described in this document. The prototype demonstrates every screen, state, and user flow you need to implement.

To view the prototype: open `AgriRent.prototype.html` in any modern browser. Use the **bottom navigator bar** (labeled "Prototype Navigator — not product UI") to jump between all 13 screens.

---

## Fidelity

**High-fidelity.** Pixel-accurate colors, typography, spacing, component shapes, and interactions are all finalised. Recreate the UI to match the prototype exactly.

---

## Recommended Tech Stack

**Frontend:** React (Next.js) — the prototype uses React-style component thinking  
**Backend:** Node.js + Express or FastAPI (Python)  
**Database:** PostgreSQL  
**File storage:** AWS S3 or Cloudflare R2 (for equipment photos, KYC docs)  
**Payments / Escrow:** Razorpay (supports escrow, UPI, NEFT)  
**Maps / GPS:** Google Maps API or Mapbox  
**SMS / OTP:** Twilio or MSG91  
**Auth:** JWT + refresh tokens; OTP via SMS for mobile login

---

## Design Tokens

### Colors

| Token          | Hex                   | Usage                                      |
| -------------- | --------------------- | ------------------------------------------ |
| Primary Green  | `#2D5C40`             | CTAs, active states, nav, icons            |
| Deep Forest    | `#0F2418`             | Headings, dark backgrounds                 |
| Dark Sidebar   | `#1A3328`             | Owner dashboard sidebar                    |
| Admin Dark     | `#0F2418`             | Admin panel sidebar                        |
| Hero BG        | `#071A0F` → `#122A1C` | Landing page gradient                      |
| Amber Accent   | `#D4810A`             | Pending states, surge pricing, CTA variant |
| Canvas         | `#F5F2EB`             | Page background                            |
| White          | `#FFFFFF`             | Cards, panels                              |
| Card Border    | `#E5E0D5`             | All card/panel borders                     |
| Muted Border   | `#DDD8CE`             | Input borders, dividers                    |
| Success Green  | `#22A55D`             | Active badges, success states              |
| Soft Green BG  | `#E8F3EC`             | Verified badges, success tints             |
| Warning Yellow | `#FEF3CD`             | Escrow notes, surge warnings               |
| Error Red      | `#C0391A`             | Dispute, reject actions                    |
| Text Primary   | `#1A231E`             | Body text                                  |
| Text Secondary | `#5C6B62`             | Supporting text                            |
| Text Muted     | `#8A9E92`             | Labels, timestamps, placeholders           |

### Typography

| Usage            | Family           | Size               | Weight  |
| ---------------- | ---------------- | ------------------ | ------- |
| Display headings | Sora             | 76px / 48px / 32px | 800     |
| Section headings | Sora             | 28px / 24px        | 700–800 |
| Card headings    | Sora             | 17px / 15px        | 700     |
| Body text        | DM Sans          | 16px / 14px / 13px | 400–500 |
| Labels / caps    | DM Sans          | 10–11px            | 700     |
| Monospace (IDs)  | system monospace | 12px               | 400     |

Google Fonts import:

```
https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap
```

### Spacing & Radii

- Page max-width: `1200px` (detail), `1100px` (dashboard/search), `900px` (my bookings), `660px` (notifications, add equipment)
- Card border-radius: `16px` (large), `12px` (medium), `10px` (small/inputs), `8px` (badges/buttons)
- Page padding: `32px` horizontal, `28px` top
- Card padding: `22px` (standard), `18px` (compact)
- Gap between grid cards: `20px` (search grid), `16px` (dashboard)
- Input padding: `11px 14px`

---

## Screens / Views

### 1. Landing Page

**Purpose:** Marketing homepage. Converts new visitors to sign-ups or search.

**Layout:** Full-page, single column. Sections:

- **Nav** (72px height): Logo left, links center (For Renters, For Owners, How It Works, Pricing), Sign In + Get Started buttons right. Dark green gradient background.
- **Hero** (min-height 100vh): Dark green radial gradient bg. Centered content: status pill, H1 (76px/800), subtext, two CTA buttons, stat strip (10k+ listings / 50k+ farmers / 200+ districts).
- **How It Works** (3-column grid): White cards with step number, title, body. Middle card has a green/amber gradient top border accent.
- **Browse by Category** (flex chips): All Equipment (green filled), others white outlined.
- **Featured Near You** (3-column card grid): Equipment cards with gradient thumbnail, name, type/HP, price/day, rating, location.
- **Why AgriRent** (2-column): Left: heading + body + CTA. Right: 2×2 feature grid (Secure Escrow, GPS Tracking, Offline-First, Dynamic Pricing).
- **CTA Banner**: Centered, H2 + body + two buttons.
- **Footer** (dark green `#0F2418`): Logo, copyright, links.

**Equipment Card Anatomy:**

- Gradient thumbnail (170px height), positioned badges (Top Rated, distance)
- Name (Sora 15px/700), type·HP subtext
- Price/day (Sora 16px/700, green), star rating, location
- Click → Equipment Detail screen

---

### 2. Sign In

**Purpose:** Authenticate existing users. Two methods: Mobile OTP and Email+Password.

**Layout:** Two-column full-height split.

- **Left panel** (420px, dark green gradient): Logo, headline, 3 feature bullets with check icons, copyright.
- **Right panel** (flex:1, canvas background): Centered form card (max-width 400px).
  - Page title "Welcome back" + subtitle
  - **Auth tab toggle** (Mobile OTP | Email & Password) — pill switcher, green active state
  - **OTP flow:** Phone input (+91 prefix block + number field) → "Send OTP" button → transitions to 6 individual digit input boxes + "Verify & Sign In" button
  - **Email flow:** Email input + Password input + "Forgot password?" link + "Sign In" button
  - Divider "or"
  - Google SSO button
  - Sign up link → Onboarding

**State transitions:**

- `signinTab`: `'otp'` | `'email'`
- `otpSent`: `false` → `true` (phone input → digit entry)

**API endpoints needed:**

- `POST /auth/otp/send` — body: `{ phone: "+91XXXXXXXXXX" }`
- `POST /auth/otp/verify` — body: `{ phone, otp: "XXXXXX" }` → returns JWT
- `POST /auth/login` — body: `{ email, password }` → returns JWT
- `POST /auth/google` — Google OAuth token exchange

---

### 3. Equipment Search & Discovery

**Purpose:** Browse and filter available equipment by category, location, distance.

**Layout:**

- **Sticky header** (64px): Logo, search input (flex:1, max 520px), location chip (Ludhiana, PB), user avatar.
- **Filter bar**: Category pills (All Equipment, Tractors, Combine Harvesters, Power Tillers, Rotavators, Crop Sprayers, Irrigation Pumps, Threshers) + More Filters button + sort dropdown.
- **Result count**: "X results near Ludhiana"
- **Equipment grid** (3-column, repeat(3, 1fr)): Equipment cards (same anatomy as landing featured cards but 170px thumbnail height).

**Equipment Card:**

- Gradient thumbnail with color per category (tractors: dark green, harvesters: amber-brown, tillers: dark blue)
- Name (Sora 14px/700), type·HP (12px muted)
- Price/day (Sora 15px/700, green), /day label
- Star rating + review count + location
- Click → Equipment Detail

**Filter behaviour:** Selecting a category pill filters the card grid to matching equipment types.

**API endpoints needed:**

- `GET /equipment?location={lat,lng}&radius=50&type=Tractor&page=1&limit=12`
- Response: `{ results: Equipment[], total: number }`

---

### 4. Equipment Detail + Booking Rate Calculator

**Purpose:** View full equipment details and build a booking quote interactively.

**Layout:** Two-column (1fr + 378px sticky sidebar), max-width 1200px.

**Left column:**

- **Photo gallery strip** (370px height): Dark gradient placeholder, 3 thumbnail previews bottom-right, "Top Rated" badge top-left, photo count top-right.
- **Title block**: Equipment name (Sora 26px/800), type·HP·year subtext, "Excellent Condition" + "✓ KYC Verified" green badges, Save button.
- **Rating row**: Stars, score, review count, location, distance.
- **Specs grid** (3-column): Engine HP, Year, Usage Hours, Fuel, Drive, Condition — each in a `#F5F2EB` rounded tile.
- **Owner card**: Avatar, name, member since, rating, response time, Verified badge, Message button.

**Right column (sticky, top: 82px):**

- **Booking Calculator** — three internal states: `calc` | `confirm` | `success`

  **Calc state:**

  - Base rate display (₹1,200/day) + "↑ 15% Harvest Surge" amber badge
  - Duration selector: Hours / Days / Weeks tab switcher → range slider → value display
  - Transport Distance: range slider (0–200km) → ₹12/km
  - Add-ons (checkbox list): Damage Waiver (+₹200/day), Trained Operator (+₹800/day), Fuel Package (+₹400/day)
  - Cost breakdown: base, transport, insurance (3%), optional add-ons, surge (15%), multi-day discount (5% for 3+ days, 10% for 7+ days)
  - **Total** (Sora 24px/800, green)
  - "Book Now — ₹X,XXX" CTA (green)

  **Confirm state:** Summary of booking + total + escrow notice + "Confirm & Pay" amber button + "← Edit Booking" link

  **Success state:** Green checkmark, Booking ID, total paid, "View My Bookings" button

**API endpoints needed:**

- `GET /equipment/:id`
- `POST /bookings` — body: `{ equipmentId, startDate, endDate, durationUnit, distanceKm, addOns: { operator, damageWaiver, fuel } }`
- `GET /bookings/:id/quote` — dynamic pricing calculation

---

### 5. My Bookings (Renter View)

**Purpose:** Renter's history and active bookings.

**Layout:** Max-width 920px, centered.

- **Stats row** (4-column grid): Total (18), Active (green), Upcoming (amber), Total Spent (green card).
- **Filter tabs** (pill style): All (18) | Active (2) | Upcoming (3) | Completed (13)
- **Booking list** (vertical stack, gap 12px):

**Booking Card (horizontal flex):**

- Left: 130px gradient thumbnail (no-shrink)
- Right content:
  - Equipment name (Sora 15px/700) + owner + location
  - Amount (Sora 16px/700) + "Total paid" label
  - Date range, duration, status badge
  - Action buttons: "View Details" (green tinted) + "Receipt" (muted)

**Status badge colours:**

- Active: `rgba(34,165,93,0.15)` bg, `#22A55D` text
- Upcoming: `rgba(212,129,10,0.15)` bg, `#D4810A` text
- Completed: `#F0F0EE` bg, `#8A9E92` text

**API endpoints needed:**

- `GET /bookings?userId={id}&status=all|active|upcoming|completed`

---

### 6. Booking Detail + GPS Handover

**Purpose:** Full detail view for a single booking. Shows status, live GPS, digital handover checklist, payment receipt, and owner contact.

**Layout:** Two-column (1fr + 330px), max-width 1100px.

**Left column:**

1. **Equipment strip** (horizontal card): 130px gradient thumbnail + name/HP/year/owner + status badge + dates/duration/location.
2. **Status timeline** (4 stages, flex row): Confirmed → Picked Up → In Use (amber, active) → Returned (grey, pending). Each stage: 36px circle icon + label + timestamp. Connecting lines change color with progress.
3. **Live GPS card**:
   - Header with "Tracking Active" green pulsing dot
   - 190px map placeholder (SVG grid + path lines + amber location marker dot with glow)
   - "Current Location" coordinates + "Last update" — bottom overlays
   - Stats row: Speed (12 km/h), Area Covered (3.4 acres), Geo-fence status (Inside ✓)
4. **Digital Handover Checklist** (5 items):
   - Each: checkbox + label + optional sub-note, in `#F9F7F3` rounded tile
   - Items: (1) Equipment condition (2) Attachments present (3) Fuel level (4) Engine hours (5) Digital contract signed
   - "+ Add Photo Evidence" dashed button

**Right column:**

- **Escrow status card** (green): Amount + progress bar + "Released after verified return"
- **Payment receipt card**: Line-by-line breakdown (base, transport, insurance, damage waiver, surge, discount, total)
- **Owner contact card**: Avatar + name + rating + Message + Call buttons
- **Dispute button**: Red-outlined

**API endpoints needed:**

- `GET /bookings/:id`
- `GET /bookings/:id/gps` — `{ lat, lng, speed, areaCovered, geofenceStatus, lastUpdate }`
- `PUT /bookings/:id/handover` — body: `{ checklist: boolean[] }`
- `POST /bookings/:id/dispute` — body: `{ reason, description }`

---

### 7. Add Equipment (Owner Wizard)

**Purpose:** Owner lists new equipment in 4 steps.

**Layout:** Max-width 660px, centered. Sticky header with step indicator (4 numbered dots with connecting lines, current = green filled, done = green, pending = grey).

**Step 1 — Category + Basic Info:**

- 4-column category grid (Tractor selected by default, green border + glow)
- Form fields: Brand (select), Model (text), Year (select), Engine HP (number), Drive (2WD/4WD), Location (text), Condition (3-button toggle: Excellent / Good / Fair)

**Step 2 — Specifications & Features:**

- Hours Used (number input)
- Add-ons available (2-column checkbox grid): Trained operator, Self-delivery, Diesel included, GPS device fitted, Damage waiver offered, Night work capable
- Description (textarea)

**Step 3 — Pricing:**

- AI Rate Suggestion card: 3-column Low/Suggested/High with Suggested highlighted in green
- Daily Rate (₹, green border = primary), Security Deposit (₹)
- Multi-day discount checkboxes (3+ days: 5%, 7+ days: 10%)
- Min. Rental Duration (select)

**Step 4 — Photos & Documents:**

- 4-column photo upload grid (Main Photo dashed green, others dashed grey)
- Document upload list: RC (required), Insurance (required), Service Records (optional) — each with "Upload" button

**Navigation:** Back / Continue buttons (Back = white outlined, Continue = green filled). Step 4 final button = amber "Submit for Review →"

**API endpoints needed:**

- `POST /equipment` (multipart/form-data) — all fields + photos
- `POST /equipment/:id/documents` — upload RC, insurance, service records
- `GET /equipment/price-suggestion?type=Tractor&location=Ludhiana` — returns `{ low, suggested, high }`

---

### 8. Owner Dashboard

**Purpose:** Equipment owner's management hub. 4 tab views.

**Layout:** Two-column: 240px dark sidebar + flex:1 content area.

**Sidebar (`#1A3328`):**

- Logo + "AgriRent" wordmark
- User info: avatar initial (green circle), name, "Equipment Owner" subtext
- Nav links: Overview · My Listings · Bookings (amber badge "3") · Earnings
- "Browse as Renter" link (muted)
- Footer: "3 listings active" green dot

**Tab: Overview**

- Stats row (4-column): Total Earnings (₹1.24L, +18%), Active Listings (3), Bookings June (12, 3 pending), Avg Rating (4.8★ green card)
- Earnings bar chart (6-month, June highlighted lighter green) in a 300px card
- Recent Bookings table: Equipment | Renter | Dates | Amount | Status

**Tab: My Listings**

- 3-column card grid: Equipment cards with gradient thumbnail + "Active" badge + name/type/HP + price/day + Edit button

**Tab: Bookings**

- Full-width table with filters (All | Active | Completed): ID | Equipment | Renter | Dates | Amount | Status

**Tab: Earnings**

- 2-column: bar chart (with ₹k labels above bars) + payout summary (Total Earned, Platform Commission 14%, Net Payout, Next Payout)

**API endpoints needed:**

- `GET /owners/:id/stats`
- `GET /owners/:id/listings`
- `GET /owners/:id/bookings?status=all|active|completed`
- `GET /owners/:id/earnings?period=6months`
- `GET /owners/:id/payouts`

---

### 9. Admin Panel

**Purpose:** Platform admin manages users, verifications, bookings, and disputes.

**Layout:** 240px dark (`#0F2418`) sidebar + flex:1 content.

**Sidebar:** Logo + "ADMIN" amber badge. Nav sections: Main (Dashboard, Users, Equipment, Bookings, Payments) and System (Settings, Audit Logs).

**Dashboard content:**

- Stats grid (3-column × 2 rows): Total Users (8,432), Equipment Listed (10,241), Pending Verification (23 — amber card), Active Bookings (156), Revenue June (₹8.2L), Open Disputes (4)
- **Verification Queue table**: Applicant | Type (Owner/Cooperative/Transporter — color-coded badges) | Location | Documents | Submitted | Actions (Approve green / Reject red)

**Verification type badge colours:**

- Owner: `#E8F3EC` bg, `#2D5C40` text
- Cooperative: `#EEF0FF` bg, `#4A5FDB` text
- Transporter: `#FEF3CD` bg, `#92600A` text

**API endpoints needed:**

- `GET /admin/stats`
- `GET /admin/verifications?status=pending`
- `PUT /admin/verifications/:id` — body: `{ status: 'approved' | 'rejected', reason? }`
- `GET /admin/users`
- `GET /admin/bookings`
- `GET /admin/disputes`

---

### 10. Messages

**Purpose:** In-app chat between renter and equipment owner around a booking.

**Layout:** Full-height two-column (320px sidebar + flex:1 chat area). Height = viewport minus header.

**Left sidebar:**

- Search input (with icon)
- Conversation list (scrollable): Each item = avatar (colored circle, initials) + name + equipment name + message preview + timestamp. Active item: `#F0F9F4` bg + green left border. Unread: green dot.

**Chat area:**

- **Header**: Avatar + name + "Online · Booking BK-XXXX" + "View Booking" button
- **Messages** (scrollable, flex column, gap 14px): Each bubble — mine = right-aligned, green bg, `borderRadius: 14px 14px 4px 14px`; theirs = left-aligned, white bg, `borderRadius: 14px 14px 14px 4px`. Timestamp below bubble.
- **Input**: Text field + send button (green circle with paper-plane icon)

**API endpoints needed:**

- `GET /conversations?userId={id}`
- `GET /conversations/:id/messages`
- `POST /conversations/:id/messages` — body: `{ text }`
- `WS /conversations/:id` — WebSocket for real-time messages

---

### 11. Notifications

**Purpose:** Chronological notification feed grouped by date.

**Layout:** Max-width 660px, centered.

**Header:** "Mark all read" button right-aligned.

**Groups:** Today / Yesterday / Earlier

**Notification item:**

- 36×36px rounded icon badge (color per type: booking=`#E8F3EC`, payment=`#FEF3CD`, GPS=`#EEF0FF`, info=`#F5F2EB`) with short text label (BK, PAY, GPS, REV, OK, NEW)
- Title (13px/600) + body text (13px, `#5C6B62`) + timestamp (11px muted)
- Unread items: white bg + `#E5E0D5` border; read: `#F9F7F3` bg
- Unread green dot (7px) right-aligned

**API endpoints needed:**

- `GET /notifications?userId={id}`
- `PUT /notifications/read-all`
- `PUT /notifications/:id/read`

---

### 12. Profile / Settings

**Purpose:** User manages personal info, bank details, KYC, and app preferences.

**Layout:** Two-column (280px left card + flex:1 settings panel), max-width 1000px.

**Left card:**

- 80px avatar circle (green, initial letter)
- Name, role/location
- Verification badges (Aadhaar ✓, KYC Done ✓)
- "Edit Photo" button
- Activity Summary: Total Bookings, Member Since, Total Spent, Avg Rating Given
- "Sign Out" red-outlined button

**Right panel — 4 tabs:**

**Personal Info:** Name, Mobile, Email, State (select), District, Farm Size (4-button toggle), Save button.

**Bank Details:** Account Holder Name, Account Number, IFSC Code, Bank Name, UPI ID, Save button. Info banner at top.

**KYC Status:** Verified banner (green). Document list:

- Aadhaar ✓ Verified
- Farm Land Record ✓ Verified
- PAN Card (pending, amber warning + "Upload Now" amber button)

**Preferences:** Notification toggles (4 checkboxes), Language selector (English/हिंदी/ਪੰਜਾਬੀ/मराठी), Dark mode toggle.

**API endpoints needed:**

- `GET /users/:id`
- `PUT /users/:id`
- `PUT /users/:id/bank`
- `GET /users/:id/kyc`
- `POST /users/:id/kyc/documents` — upload PAN, Aadhaar, land records
- `PUT /users/:id/preferences`

---

### 13. Onboarding Wizard

**Purpose:** New user account creation. 3 steps.

**Layout:** Max-width 560px (step 1) / 460px (step 2) / 500px (step 3), centered. Sticky header with 3-step progress indicator + Cancel link.

**Step 1 — Choose Role:**

- Heading + subtitle
- 3 role cards (full-width buttons): Renter / Equipment Owner / Transporter. Selected card: green border + `#F0F9F4` bg + green check circle.

**Step 2 — Your Details:**

- Full Name, Mobile (+91 prefix), State + District (2-column), Farm Size (4-button toggle)

**Step 3 — Verify:**

- Aadhaar upload (dashed card, "Choose File" button)
- Farm/Land Record upload (dashed card)
- Info banner (verification 2–4 hours, can browse while waiting)
- Back + "Submit & Continue →" (navigates to Search)

**API endpoints needed:**

- `POST /auth/register` — body: `{ name, phone, state, district, farmSize, role }`
- `POST /users/:id/kyc/aadhaar` — multipart
- `POST /users/:id/kyc/land-record` — multipart

---

## Interactions & Behaviour

### Navigation Flow

```
Landing
  ├─► Sign In ──────────────► Search
  ├─► Onboarding ──────────► Search
  └─► Search
        └─► Equipment Detail + Calculator
              ├─► Booking Confirm
              │     └─► Booking Success
              └─► Messages

My Bookings ──► Booking Detail + GPS
                     └─► Messages

Owner Dashboard ──► Add Equipment Wizard (4 steps)
                └─► Messages (from booking row)
```

### Key Interactions

- **Calculator sliders**: Range inputs update cost breakdown in real time on every change event.
- **Duration unit switcher**: Switching Hours/Days/Weeks resets slider max (24/30/8) and recalculates.
- **Add-on checkboxes**: Toggle line items in cost breakdown instantly.
- **Booking flow**: Calculator → Confirm (shows summary) → Success (shows booking ID).
- **Handover checklist**: Each checkbox is independently toggleable; state persists per booking.
- **Add Equipment steps**: Back/Continue navigate `addStep` 1→4. Step 4 "Submit for Review" → Owner Dashboard.
- **Message conversations**: Clicking a conversation in sidebar updates the active chat.
- **Profile tabs**: Instant tab switching, no navigation.
- **Dashboard tabs**: Instant tab switching within sidebar.
- **OTP send**: "Send OTP" shows 6-digit entry; "← Re-enter number" goes back.

### Surge Pricing

Currently hardcoded at 15% (harvest season). Backend should calculate dynamically based on:

- Season / crop calendar
- Demand in region
- Equipment utilization rate

### Discount Rules

- 3–6 days: 5% off base rate
- 7+ days: 10% off base rate
- Discounts apply before surge

---

## State Management

### Global Auth State

```
user: {
  id, name, phone, email, role, avatar,
  isVerified, kycStatus, location, district, state, farmSize
}
token: JWT string
```

### Booking Calculator State

```
duration: number
durationUnit: 'hour' | 'day' | 'week'
distanceKm: number (0–200)
includeOperator: boolean
includeDamageWaiver: boolean
includeFuel: boolean
bookingStep: 0 (calc) | 1 (confirm) | 2 (success)
```

### Derived Pricing (all computed client-side for UX, validated server-side on submit)

```
baseRate = 1200 (from equipment)
durationDays = hours/8 | days | weeks*7
baseTotal = baseRate × durationDays
transportFee = distanceKm × 12
insurance = baseTotal × 0.03
addOnCosts = (operator ? 800×days : 0) + (waiver ? 200×days : 0) + (fuel ? 400×days : 0)
subtotal = baseTotal + transportFee + insurance + addOnCosts
surge = subtotal × surgeRate (0.15)
discount = subtotal × discountRate (0.05 or 0.10)
grandTotal = subtotal + surge − discount
```

---

## Database Schema (suggested)

```sql
users           (id, name, phone, email, role, state, district, farm_size, kyc_status, created_at)
equipment       (id, owner_id, brand, model, year, hp, drive, condition, category, location, lat, lng, daily_rate, hourly_rate, deposit, status)
equipment_docs  (id, equipment_id, type [rc|insurance|service], url)
equipment_photos(id, equipment_id, url, position)
bookings        (id, renter_id, equipment_id, start_date, end_date, duration_days, distance_km, addons jsonb, base_total, transport_fee, insurance, surge_pct, discount_pct, grand_total, status, escrow_status)
handover_checks (id, booking_id, checklist boolean[5], photos jsonb, submitted_at)
gps_pings       (id, equipment_id, booking_id, lat, lng, speed, area_covered, created_at)
conversations   (id, renter_id, owner_id, booking_id)
messages        (id, conversation_id, sender_id, text, read_at, created_at)
notifications   (id, user_id, type, title, body, read_at, created_at)
kyc_documents   (id, user_id, type [aadhaar|pan|land_record], url, verified_at, status)
bank_details    (id, user_id, holder_name, account_number, ifsc, bank_name, upi_id)
payouts         (id, owner_id, booking_id, gross, commission_pct, net, status, paid_at)
verifications   (id, user_id, type [owner|cooperative|transporter], status, docs jsonb, reviewed_by, created_at)
```

---

## Assets

No external images are used. All equipment thumbnails use CSS gradients per category:

- Tractor: `linear-gradient(135deg, #122A1C, #2D6B45)`
- Harvester: `linear-gradient(135deg, #3D2800, #8B5A10)`
- Power Tiller: `linear-gradient(135deg, #152035, #2D4A7C)`
- Rotavator: `linear-gradient(135deg, #1A2E1A, #3D6B3D)`

In production, replace with real equipment photos from S3/R2.

Icons are inline SVG throughout — no icon library dependency.

---

## Files

| File                      | Description                                                         |
| ------------------------- | ------------------------------------------------------------------- |
| `AgriRent.prototype.html` | Full interactive prototype — open in browser to view all 13 screens |
| `README.md`               | This document — complete implementation reference                   |

---

## Notes for Claude Code

1. Start by opening `AgriRent.prototype.html` in a browser and clicking through all screens with the Prototype Navigator.
2. The navigator bar at the bottom is **not part of the product** — ignore it in implementation.
3. Every screen has its own header/sidebar navigation which IS the real navigation.
4. All inline styles in the prototype map directly to CSS properties — use them as a reference.
5. The pricing calculator is the most complex component — keep it as a self-contained component with local state.
6. The GPS map is a placeholder (SVG mock) — replace with real Mapbox/Google Maps in production.
7. Escrow integration is via Razorpay — the escrow flow is: renter pays → held by Razorpay → released to owner on successful handover completion.
