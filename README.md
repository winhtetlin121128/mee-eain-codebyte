# Mee-Eain Learning Platform

Mee-Eain is a Cyber Retro learning community built with Next.js 16 App Router, React, TypeScript, Tailwind CSS 4, Drizzle ORM, Neon Postgres, and Neon Auth. The app includes learner activities, a career quiz, learning dashboards, message-in-a-bottle conversations, role-protected admin pages, and a blank volunteer area.

## Local setup

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add your Neon pooled Postgres connection string to `DATABASE_URL`. Keep `APP_URL` as `http://localhost:3000` for local development. The Neon Auth URLs are included in the example file.
4. Run `npm run db:push` to create the tables.
5. Run `npm run db:seed` to seed demo accounts and sample data. It is safe to repeat.
6. Run `npm run dev` and open [http://localhost:3000](http://localhost:3000).

The app uses the Neon Auth REST endpoints `/sign-in/email` and `/sign-up/email`. The seed process creates the six auth accounts and adds their app profiles. Demo account passwords are shared across the development accounts; never use these accounts for a public deployment.

## Environment variables

| Name | Purpose |
|---|---|
| `DATABASE_URL` | Neon pooled PostgreSQL connection string, with SSL enabled |
| `NEON_AUTH_URL` | Neon Auth REST base URL |
| `NEON_AUTH_JWKS_URL` | Remote key set used to validate session JWTs |
| `APP_URL` | Application origin sent to Neon Auth; use `http://localhost:3000` locally |

**Security:** the database password was shared in plain text while preparing the original project prompt. Rotate it in the Neon console before deploying, and keep `.env.local` private. Environment files are ignored by Git.

## Demo accounts

All accounts use the development-only password `MeeEain#2026`.

| Role | Name | Email |
|---|---|---|
| Admin | Admin Kyaw | admin@meeeain.dev |
| Volunteer | Volunteer Mya | volunteer@meeeain.dev |
| User | Aung Aung | aung@meeeain.dev |
| User | Su Su | susu@meeeain.dev |
| User | Min Thu | minthu@meeeain.dev |
| User | Hnin Hnin | hnin@meeeain.dev |

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Check strict TypeScript types |
| `npm run db:push` | Push the Drizzle schema to Neon |
| `npm run db:seed` | Seed auth accounts and sample data |
| `npm run db:studio` | Open Drizzle Studio |

## Project map

- `app/` — App Router pages, layouts, and API route handlers
- `components/` — hand-built UI, quiz, explore, chat, and admin components
- `components/ui/` — reusable Cyber Retro primitives
- `db/` — Drizzle schema, lazy Neon connection, and seed script
- `lib/` — environment validation, Neon Auth/session, guards, and server actions
- `proxy.ts` — cookie-presence gate for protected route groups; layouts enforce roles

The Neon connection is lazy so `npm run build` does not need a live database. Database-dependent pages, `db:push`, and `db:seed` do require valid Neon credentials.
