---
name: project-coroute
description: CoRoute MVP — interstate carpooling marketplace, Nashville↔Birmingham corridor
metadata:
  type: project
---

CoRoute is a Next.js 14 + Firebase + Stripe carpooling MVP. The user is building this as a business (Maryland LLC).

**Why:** Connecting workers/students who regularly travel Nashville↔Birmingham for cost-sharing rides.

**Stack:** Next.js 14 App Router, TypeScript, Tailwind, Firebase (Auth + Firestore + Storage), Stripe (payments + escrow), SendGrid (email, not yet wired).

**What was built in one session (June 2026):**
- Full auth flow: signup → verify-email → login → dashboard (with redirects)
- Auth-aware Navbar with login/logout
- Trip posting form (real Firestore write)
- Search page with real city/date filters
- Trip detail page (fetches real Firestore data + driver profile)
- Dashboard (real user stats, upcoming trips & bookings)
- My-trips (driver management: start, cancel, mark complete, confirm/decline passengers)
- My-trips/[tripId] (passenger list, emergency contacts, rate passengers)
- My-bookings (passenger view, cancel, rate driver)
- Profile page (real data + reviews)
- Settings: profile edit, emergency contact, ID upload (Firebase Storage)
- BookingSection: 3-step flow (emergency contact → Stripe payment → confirmation)
- Stripe create-intent API route (real)
- Stripe webhook handler (real signature verification)
- RatingModal (5-star + text, updates user avg rating in Firestore)

**How to apply:** When resuming work, the core flows are complete. Focus areas: SendGrid email notifications, Stripe Connect for driver payouts, recurring trip templates.
