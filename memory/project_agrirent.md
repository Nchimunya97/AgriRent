---
name: agrirent-project-context
description: AgriRent platform — tech stack, architecture decisions, Firebase plan, GitHub repo, build commands
metadata:
  type: project
---

AgriRent is a peer-to-peer agricultural equipment rental marketplace. The original design spec (`Desired creation concept/design_handoff_agrirent/README.md`) targeted Indian farmers, but the **actual built product has pivoted to Zambia**: ZMW currency (displayed as "K"), Zambia's 10 provinces (Lusaka, Copperbelt, Eastern, Southern, Central, Northern, Western, Northwestern, Muchinga, Luapula) + districts, Airtel Money/MTN MoMo/Zanaco as payout rails mentioned in copy. Confirmed by Landing.tsx copy and AddEquipment.tsx province list. Building the web app (React + Vite) first, mobile (Flutter) later.

**Why:** Reduce capital burden on small-medium farmers, increase equipment utilization.

**Actual tech stack (verified 2026-08-31, differs from original plan below):**

- Frontend: React 18 + Vite + TypeScript + Tailwind (apps/web), talks **directly to Firebase** client SDK — no real backend is in the data path.
- Data: Firestore accessed directly from the frontend via `apps/web/src/services/*Service.ts` (equipment, booking, user, message, notification, review). Collections: `users`, `equipment`, `bookings`, `conversations`/`messages`. Security enforced via `firestore.rules` (owner/participant-based rules).
- Auth: Firebase Authentication — Google Sign-In, Email/Password, **and** Phone OTP (via `RecaptchaVerifier`), all in `apps/web/src/context/AuthContext.tsx`.
- Storage: Firebase Storage (profile photos at minimum: `userService.uploadProfilePhoto`).
- Hosting: Firebase Hosting, project id `agrirent-project` (`.firebaserc`), serves `apps/web/dist`.
- `apps/functions` (tRPC on Node) and `packages/shared` Zod schemas are still present but are a **vestigial boilerplate layer** — only a minimal `user` router/schema, exercised by one demo hook (`useUsers.ts`) and not used by any real app data flow. Original plan below (Postgres/Railway) was never implemented.

**Original plan (superseded, kept for history):** Backend: tRPC on Node.js → Railway/Render; Database: PostgreSQL (Railway free tier). This did not happen — Firestore direct-access replaced it.

**GitHub:** https://github.com/Nchimunya97/AgriRent

**Design:** 13 screens, pixel-accurate design spec (India-targeted original) at `Desired creation concept/design_handoff_agrirent/README.md`. Prototype at `AgriRent.prototype.html`. Actual implementation reskinned for Zambia — treat the design doc as visual/component reference only, not as source of truth for market/copy.

**Design tokens:** Primary Green #2D5C40, Deep Forest #0F2418, Amber #D4810A, Canvas #F5F2EB. Fonts: Sora (headings) + DM Sans (body).

**Built pages (apps/web/src/pages):** Landing, SignIn, Onboarding, Search, EquipmentDetail, MyBookings, BookingDetail, AddEquipment, OwnerDashboard, AdminPanel, Messages, Notifications, Profile — all implemented, not just an MVP-5 subset.

**Known inconsistency:** `AdminPanel.tsx` still has hardcoded leftover mock data from the original India design (Punjab names/locations, ₹ INR revenue figure) — not yet updated to match the Zambia pivot. Flag this if working in that file.

**Orphan directory:** a root-level `web/` folder (sibling to `apps/web`, package name also `"web"`) is **untracked in git** and **not part of the pnpm workspace** (`pnpm-workspace.yaml` only includes `apps/*` and `packages/*`). Its contents (`HoldingPage.tsx`, `JoinTeamPage.tsx`, Strava/fitness-style images, `firebase-holding.ts`) look like an unrelated "Flinki" waitlist/holding-page project, not AgriRent. There's also an untracked `Flinki Brand Guidelines - 2026.pdf` at repo root. These appear to be accidentally-copied clutter — worth confirming with the user before touching/deleting, since they're uncommitted (could be intentional in-progress work for a different product).

**Build commands (must use WSL):**

- WSL path: `/mnt/c/Users/nchim/Desktop/Personal Project/AgriRent Project`
- Run pnpm via: `wsl --exec bash -ic "cd '/mnt/c/Users/nchim/Desktop/Personal Project/AgriRent Project' && pnpm ..."`
- Node is v24 in WSL, pnpm is v8.15.6

**How to apply:** Always use WSL for pnpm/npm commands. The pnpm store is in WSL at /mnt/c/.pnpm-store/v3.
