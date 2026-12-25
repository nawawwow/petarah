# AGENTS.md — Petarah Engineering Constitution

Operational guide for AI coding agents working on **Petarah** (Phase 1 MVP: 5-layer future-job fit & major/vocational pathway platform for Indonesian young adults aged 18–20).

> **Repository Status:** Phase 1 MVP (`M1–M8`) vertical implemented locally (Next.js 16.5.3, Drizzle 15-table schema + migration, `starter-v2026.12.1` seeds, all 20 `/api/v1` routes, `DESIGN.md` UI, unit/fairness tests, and Playwright smoke tests). Start PostgreSQL 16 via `docker compose up -d` for live migrations, seeding, and authenticated E2E testing.

## Overview & Tech Stack

- **OS & Shell:** Windows PowerShell (`;` for sequential commands; avoid `&&` / `||` or bash-only flags).
- **Target Stack:** Next.js (App Router, TypeScript `strict: true`), React, Tailwind CSS, PostgreSQL + Drizzle ORM, Zod, Vitest, Playwright.
- **Package Manager:** `npm` (default for new JS/TS repos with no lockfile).
- **Planned Layout:**
  - `src/app/` — Next.js App Router pages and route handlers (`src/app/api/v1/`).
  - `src/features/` — Domain slices (`onboarding`, `admissions`, `assessment`, `scoring`, `results`, `reality-test`, `payments`, `privacy`).
  - `src/lib/scoring/` — Pure deterministic Weighted MCDA scoring engine (zero LLM calls, zero DB side effects).
  - `src/db/` — Drizzle schema (`schema.ts`), migrations (`migrations/`), and curated seeds (`seeds/`).
  - `docs/` — Product, architecture, scoring, API, and compliance specifications.

## Core Commands (Target `package.json` Contract)

Bootstrap once (when scaffolding the empty repo):

```powershell
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
npm install
```

Day-to-day verification (once bootstrapped):

- **Dev server:** `npm run dev`
- **Build:** `npm run build`
- **Lint & Typecheck:** `npm run lint`; `npx tsc --noEmit`
- **Single unit/integration test (mandatory first loop):** `npx vitest run <path_to_test>` (e.g. `npx vitest run src/lib/scoring/__tests__/mcda.test.ts`)
- **Single E2E test:** `npx playwright test <path_to_spec>`
- **Full suite (pre-PR only):** `npm test`; `npx playwright test`
- **Database:** `npm run db:generate`; `npm run db:migrate`; `npm run db:seed`

## Architectural & Domain Invariants

1. **Deterministic Scoring Only:** Never invoke an LLM to compute scores, rank majors/occupations, or mutate `Weighted MCDA` weights. All outputs must be reproducible to 2 decimals for identical `(assessment_session_id, scoring_version)`.
2. **Hard Age-Gate (`>= 18` Years):** Phase 1 accepts adults aged 18+ only (`Asia/Jakarta` server date). Users `< 18` must never create `users` rows, store birthdates, or persist assessment answers (`HTTP 401/403` on `/api/v1/assessments/*`).
3. **Rule-Based Admissions Eligibility:** Keep SNPMB/UTBK-SNBT year rules in versioned config (`admission_rules_year = 2027`), never hardcoded across UI components.
4. **Transparency & Anti-Bias:** Always return a 5-path portfolio (2 Primary, 2 Adjacent, 1 Long-Tail) with `scoring_version`, `dataset_version`, P1–P4 AI-resilience breakdown, and data citations (`O*NET`/`ESCO` CC BY 4.0). Never display absolute claims such as `"100% aman AI"` or `"pasti cocok"`.
5. **Non-Clinical Boundary:** Display the `UU 23/2022` non-clinical disclaimer before assessment start. Never implement clinical diagnoses, IQ tests, MBTI, or VAK learning styles.
6. **Strict Typing & Error Contracts:** Keep TypeScript `strict: true` (no `any`). Validate all inputs/env vars with Zod and return RFC 9457 Problem Details JSON for API errors.
7. **Server/Client Separation:** Keep DB access, encryption (`AES-256-GCM`), payment webhook HMAC verification, and scoring execution strictly server-side.
8. **Language Policy:** Write code identifiers, comments, docstrings, API schemas, commit messages, PRs, and issues in **English**. Write end-user UI copy and user communications in **Bahasa Indonesia**.

## Boundaries & Never Do Rules

- **Never** modify `.next/`, `node_modules/`, `dist/`, `out/`, `package-lock.json`, or already-applied SQL files under `src/db/migrations/`.
- **Never** commit `.env`, `.env.local`, API keys, encryption keys, or payment secrets; audit `git diff --cached` before committing.
- **Never** scrape PDDikti or bypass `reCAPTCHA`/rate limits; use official open datasets (`data.kemdiktisaintek.go.id`), official API requests, or CC BY 4.0 taxonomies.
- **Never** add sponsored university rankings (`pay-to-rank`), B2B school/Guru BK dashboards, or `< 18` parental-consent OTP flows into Phase 1.
- **Never** train third-party AI models on user personal or assessment data.
- **Never** push directly to `main`, run raw `git push --force`, pass `--no-verify`, or run remote writes (`git push`, `gh pr create`, etc.) without explicit user approval.

## Git & PR Workflow

- Follow GitHub Flow: branch from `main` as `<prefix>/<issue-or-slug>` (`feat`, `fix`, `refactor`, `docs`, `test`, `chore`).
- Write Conventional Commits (`<type>(<scope>): <lowercase imperative summary>`, max 72 chars), atomic and self-contained.
- Keep PRs small (< 400 LOC), verify targeted tests + `npm run lint` + `npx tsc --noEmit`, and include linked issue (`Closes #N`).

## Documentation Pointers

- [README.md](README.md) — Project overview, setup, and environment matrix.
- [docs/index.md](docs/index.md) — Complete Diataxis documentation hub.
- [docs/prd/mvp-v2-gapyear.md](docs/prd/mvp-v2-gapyear.md) — Phase 1 PRD, MoSCoW, Non-Goals, and `Given/When/Then` acceptance criteria.
- [docs/reference/scoring-engine.md](docs/reference/scoring-engine.md) — Exact Weighted MCDA math, P1–P4 penalties, and SNPMB 2027 rules.
- [docs/reference/data-schema.md](docs/reference/data-schema.md) — PostgreSQL schema & ER diagram.
- [docs/reference/compliance-and-ethics.md](docs/reference/compliance-and-ethics.md) — `UU PDP 27/2022`, `UU 23/2022`, and CC BY 4.0 obligations.
- [docs/api/endpoints.md](docs/api/endpoints.md) & [docs/api/openapi.yaml](docs/api/openapi.yaml) — REST API contracts.
