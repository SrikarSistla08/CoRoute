# CoRoute MVP

Local development and quickstart

1. Install dependencies

```bash
npm install
```

2. Create `.env.local` at project root with the Firebase and Stripe variables:

```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=...
STRIPE_SECRET_KEY=...
STRIPE_WEBHOOK_SECRET=...
```

3. Run dev server

```bash
npm run dev
```

4. Seed sample data (requires Firebase service account JSON and `FIREBASE_ADMIN_SDK_KEY` env pointing to the file):

```bash
export FIREBASE_ADMIN_SDK_KEY=/path/to/service-account.json
npm run seed
```

Project structure and next steps
- Frontend: Next.js 14 App Router, TypeScript, Tailwind
- Backend: Firebase Firestore, Auth, Storage; Stripe placeholders in `src/lib/stripe.ts`

Next recommendations:
- Wire server-side Stripe intents and webhook handling
- Implement driver payouts (Stripe Connect)
- Add email templates with SendGrid
