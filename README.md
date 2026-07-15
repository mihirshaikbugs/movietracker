# Movie & TV Tracker

A full-stack movie/TV tracking app (Letterboxd-style) built to be intentionally
authorization-heavy: every mutating endpoint validates ownership and role on
the server, independent of anything the client sends. It's designed for
Broken Access Control (BOLA/IDOR, privilege escalation, missing function-level
auth) testing by PerfAI, but is also a fully working product.

## Tech stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, shadcn/ui
- **Backend:** Next.js API routes
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** Clerk
- **Data:** TMDB API (movies, TV, search, cast, genres, recommendations)

## Prerequisites

- Node.js 20+
- A PostgreSQL database (local, [Neon](https://neon.tech), [Supabase](https://supabase.com), or Vercel Postgres)
- A free [Clerk](https://dashboard.clerk.com) application
- A free [TMDB](https://www.themoviedb.org/settings/api) API Read Access Token (v4 auth)

### Zero-signup local dev

To just click around locally without creating any accounts:

- **Auth:** leave `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` unset entirely (don't
  put placeholder values in `.env`). `@clerk/nextjs` detects this and auto-provisions a
  temporary "keyless" dev instance on `next dev` startup — full working sign-in/sign-up,
  no Clerk account needed. A banner in the corner lets you claim it into a real account later.
- **Database:** `brew install postgresql@16 && brew services start postgresql@16 && createdb movie_tv_tracker`,
  then set `DATABASE_URL="postgresql://$(whoami)@localhost:5432/movie_tv_tracker"` and run `npm run db:push`.
- **Movie data:** there's no signup-free alternative to TMDB — without a real token, TMDB-backed
  sections render empty (gracefully, not crashed) instead of showing real posters/titles.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the env template and fill in your keys:

   ```bash
   cp .env.example .env
   ```

   - `DATABASE_URL` — your Postgres connection string
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` — from Clerk's API Keys page
   - `CLERK_WEBHOOK_SECRET` — create a webhook in Clerk (Dashboard → Webhooks) pointing at
     `<your-deployed-url>/api/webhooks/clerk` (locally, use the Clerk CLI or a tunnel like
     `ngrok`), subscribed to `user.created`, `user.updated`, `user.deleted`
   - `TMDB_API_ACCESS_TOKEN` — the "API Read Access Token" from TMDB settings

3. Push the Prisma schema to your database:

   ```bash
   npm run db:push
   ```

4. Run the dev server:

   ```bash
   npm run dev
   ```

5. Sign up through the app once (this fires the Clerk webhook and creates your
   local `User` row), then promote yourself to admin:

   ```bash
   npm run make-admin -- <your-username>
   ```

   This is the only way to create an ADMIN account — intentionally, since
   privilege escalation via a normal API call is one of the things this app
   is built to reject.

## Authorization model

All identity and role checks resolve through [`src/lib/auth.ts`](src/lib/auth.ts):

- `getCurrentUser()` — resolves the Clerk session to the local `User` row (the only source of truth for identity).
  Primarily synced via the `/api/webhooks/clerk` webhook, with a fallback in `getCurrentUser()` itself
  (shared logic in `src/lib/sync-user.ts`) that pulls the profile from Clerk's server API if the webhook
  was missed or delayed — e.g. no public tunnel in local dev — so a signed-in session is never stuck unusable.
- `requireUser()` — 401 if signed out, 403 if banned
- `requireAdmin()` — 403 unless `role === "ADMIN"`
- `assertOwnerOrAdmin(user, resourceOwnerId)` — 403 unless the caller owns the resource or is an admin

Every API route in `src/app/api/**` calls one of these before touching the
database, and re-derives ownership from the database (never from a client-
supplied `userId`/`ownerId`/`role`). Private watchlists return a plain 404 to
non-owners so their existence isn't leaked. Profile updates use an explicit
allow-list that excludes `role`, so a user can never self-promote to admin.
Review deletion has two separate code paths — self-service (`/api/reviews/[id]`,
author-only) and moderation (`/api/admin/reviews/[id]`, admin-only) — so the
two privilege levels can be tested independently.

## Project structure

```
src/
  app/                 # Pages (App Router) + API routes
  components/          # Reusable UI (shadcn primitives in components/ui)
  lib/                  # prisma client, TMDB client, auth/authorization helpers, utils
  types/                # Shared TypeScript types
prisma/
  schema.prisma         # User, Watchlist, WatchlistMovie, WatchedMovie, Review
  promote-admin.ts       # CLI script to bootstrap the first admin
```

## Deployment (Vercel)

1. Push this repo to GitHub and import it into Vercel.
2. Set the same environment variables from `.env.example` in the Vercel project settings.
3. Point your Clerk webhook at `https://<your-domain>/api/webhooks/clerk`.
4. Vercel runs `prisma generate && next build` automatically (see the `build` script).
