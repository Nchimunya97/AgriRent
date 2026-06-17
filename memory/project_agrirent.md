---
name: agrirent-project-context
description: AgriRent platform — tech stack, architecture decisions, Firebase plan, GitHub repo, build commands
metadata:
  type: project
---

AgriRent is a peer-to-peer agricultural equipment rental marketplace for Indian farmers. Building the web app (React + Vite) first, mobile (Flutter) later.

**Why:** Reduce capital burden on small-medium farmers, increase equipment utilization.

**Tech Stack:**

- Frontend: React + Vite + TypeScript + Tailwind + Shadcn UI (apps/web)
- Backend: tRPC on Node.js → deploy to Railway/Render free tier (apps/functions)
- Auth: Firebase Authentication (phone OTP + Google)
- Storage: Firebase Storage (equipment photos, KYC docs)
- Hosting: Firebase Hosting (frontend)
- Database: PostgreSQL (Railway free tier)

**Firebase plan:** Free (Spark) — no Cloud Functions. Auth + Storage + Hosting only.

**GitHub:** https://github.com/Nchimunya97/AgriRent

**Design:** 13 screens, pixel-accurate design spec at `Desired creation concept/design_handoff_agrirent/README.md`. Prototype at `AgriRent.prototype.html`.

**Design tokens:** Primary Green #2D5C40, Deep Forest #0F2418, Amber #D4810A, Canvas #F5F2EB. Fonts: Sora (headings) + DM Sans (body).

**MVP Core 5 features:** Auth (OTP/Google), Equipment listing, Search/browse, Booking request, Owner dashboard.

**Build commands (must use WSL):**

- WSL path: `/mnt/c/Users/nchim/Desktop/Personal Project/AgriRent Project`
- Run pnpm via: `wsl --exec bash -ic "cd '/mnt/c/Users/nchim/Desktop/Personal Project/AgriRent Project' && pnpm ..."`
- Node is v24 in WSL, pnpm is v8.15.6

**How to apply:** Always use WSL for pnpm/npm commands. The pnpm store is in WSL at /mnt/c/.pnpm-store/v3.
