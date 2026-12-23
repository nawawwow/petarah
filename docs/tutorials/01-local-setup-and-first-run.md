---
title: 01 — Local Setup & First Run
description: Step-by-step tutorial to bootstrap Petarah with Next.js App Router, PostgreSQL, Drizzle, Vitest, and Playwright on Windows PowerShell.
sidebar_position: 1
---

# Tutorial 01 — Local Setup & First Run

This hands-on tutorial takes the greenfield `petarah` documentation repository to a running local Next.js application with passing tests.

## Prerequisites

- **Node.js** `>= 20.11.0` and **npm** `>= 10.0.0`
- **PostgreSQL** `>= 15` (Docker Desktop, native install, or a free Neon dev branch)
- **Windows PowerShell 5.1+** (use `;` instead of `&&`)

## Step 1 — Scaffold Next.js App Router

From `C:\Users\ahmad\OneDrive\Projects\Website\Next\petarah`:

```powershell
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```

Confirm existing `docs/`, `AGENTS.md`, `CLAUDE.md`, `README.md`, and `.env.example` remain intact.

## Step 2 — Install Core Dependencies

```powershell
npm install drizzle-orm pg zod @react-pdf/renderer lucide-react
npm install -D drizzle-kit tsx vitest @vitejs/plugin-react @playwright/test @types/pg
```

Add these scripts to `package.json`:

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:seed": "node --import tsx src/db/seeds/index.ts"
  }
}
```

## Step 3 — Configure `.env.local`

```powershell
Copy-Item .env.example .env.local
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Paste generated 32-byte base64 strings into `SESSION_SECRET` and `PII_ENCRYPTION_KEY`, and set `DATABASE_URL` to your local PostgreSQL instance. Keep `OTP_PROVIDER="console"` and `PAYMENT_PROVIDER="mock"`.

## Step 4 — Build & Verify the Pure Domain Modules First

Keep admissions policy decoupled from scoring math:

1. Implement `computeEligibility2027()` in `src/features/admissions/rules/2027.ts` and verify `AC-02.1` to `AC-02.3`.
2. Implement `scorePathways()` (`Weighted MCDA` + multiplicative `P1–P4` + `5-path quota`) in `src/lib/scoring/` (zero DB or UI coupling), consuming the eligibility result from step 1.
3. Run your first targeted test:

```powershell
npx vitest run src/lib/scoring/__tests__/mcda.test.ts
```

## Step 5 — Run Migrations, Seed, and Start App

```powershell
npm run db:generate; npm run db:migrate; npm run db:seed
npm run dev
```

Verify static checks before opening your first PR:

```powershell
npm run lint; npx tsc --noEmit; npm run build
```
