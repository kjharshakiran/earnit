# EarnIt

A small family task/points/rewards app. Parents set up tasks
worth points; the kid logs in daily with a PIN, checks off what they've done, and
redeems points for rewards. Everyone can browse the calendar and see
analytics on completion and points over time.

Stack: Next.js (App Router, TypeScript) + Tailwind + Firebase Firestore,
deployed on Vercel.

## 1. Create a Firebase project

1. Go to the [Firebase console](https://console.firebase.google.com/) → create a project.
2. Build → Firestore Database → Create database → **Production mode**.
3. Once created, replace the default rules with the contents of
   [`firestore.rules`](./firestore.rules) (Firestore → Rules tab) and publish.
   The app only talks to Firestore through the Admin SDK on the server, so
   client access is denied entirely.
4. Project settings (gear icon) → Service accounts → **Generate new private key**.
   This downloads a JSON file with `project_id`, `client_email`, and `private_key`.

## 2. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in the three `FIREBASE_*`
values from the downloaded JSON, plus a `SESSION_SECRET` (generate one with
`openssl rand -base64 32`).

```bash
cp .env.local.example .env.local
```

## 3. Install dependencies and seed accounts

```bash
npm install
npm run seed
```

The seed script prompts for both parents' names and passwords, and the
kid's name and PIN, and writes hashed credentials to Firestore. Re-run it anytime to
change a password/PIN.

## 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 5. Deploy to Vercel

1. Push this repo to GitHub and import it in [Vercel](https://vercel.com/new).
2. In the Vercel project's Environment Variables settings, add the same four
   variables from `.env.local` (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`,
   `FIREBASE_PRIVATE_KEY`, `SESSION_SECRET`). For `FIREBASE_PRIVATE_KEY`,
   paste it with literal `\n` sequences, same as the local file.
3. Deploy. `npm run seed` only needs to be run once (locally, pointed at the
   same Firebase project) — Vercel doesn't need to run it.

## How it's organized

- `src/lib/` — Firestore access, auth, session, and business logic (points,
  task scheduling, calendar summaries, analytics). Nothing here touches React.
- `src/app/admin/` — parent portal (manage tasks/rewards, calendar, analytics,
  redemption log).
- `src/app/kid/` — the kid's portal (today's tasks, rewards, calendar, progress).
- `src/components/` — shared UI (nav bar, month calendar grid, charts).
- `scripts/seed.ts` — one-time interactive setup for the three accounts.

## Data model

Firestore collections: `users`, `tasks` (recurring or one-off templates),
`completions` (one doc per task done on a given date), `rewards` (redeemable
catalog), `redemptions` (redemption log). Points balance is
`sum(completions.points) - sum(redemptions.pointsCost)`, computed on read.

## Ideas for later

- Approval step for tasks the kid adds themselves.
- Multiple kids (the schema already keys everything by task/date, not by
  kid — add a `kidId` field to `tasks`/`completions`/`redemptions` and filter
  by the logged-in kid).
- Push notifications / reminders.
- Redemption approval queue instead of instant redeem.

## Personalising names

Set `NEXT_PUBLIC_KID_NAME` (and optionally `NEXT_PUBLIC_APP_NAME`) in `.env.local` or your Vercel project settings. No personal names live in the source.
