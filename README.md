# Petarah

> **Peta arah menuju masa depan.**  
> Evidence-based 5-layer career & university major/vocational matching platform for Indonesian young adults (Phase 1 MVP: ages 18–20, gap-year & prospective students).

[![Status](https://img.shields.io/badge/status-mvp--local--ready-0f766e.svg)](#installation--quick-start)
[![Phase](https://img.shields.io/badge/phase-MVP_v2.0_18+-0f766e.svg)](docs/prd/mvp-v2-gapyear.md)
[![Stack](https://img.shields.io/badge/stack-Next.js_%7C_TypeScript_%7C_PostgreSQL-111827.svg)](docs/architecture/system-overview.md)
[![Compliance](https://img.shields.io/badge/compliance-UU_PDP_%7C_CC_BY_4.0-475569.svg)](docs/reference/compliance-and-ethics.md)
[![License: AGPL v3](https://img.shields.io/badge/license-AGPL--3.0-0f766e.svg)](LICENSE)

Petarah helps gap-year graduates (`SMA/MA/SMK/Paket C`) and undecided early-year students choose **3–5 resilient university major and vocational pathways**—not by a single static personality quiz or black-box AI prompt, but by combining **five validated measurement layers**, deterministic transparent scoring (**Weighted MCDA**), **SNPMB 2027 admissions eligibility checks**, **human-shield AI resilience (P1–P4)**, and concrete **Reality-Test actions**.

## Architecture Snapshot

```mermaid
flowchart LR
    U["User (18-20 Gap-Year)"] --> Web["Next.js App Router (PWA)"]
    Web --> Gate["Age-Gate 18+ & UU PDP Consent"]
    Web --> Adm["SNPMB 2027 Eligibility Rules"]
    Web --> Assess["5-Layer Modular Assessment"]
    Web --> Engine["Deterministic MCDA Engine"]
    Engine --> DB[("PostgreSQL + Drizzle")]
    Web --> Pay["Payment Adapter (QRIS/VA)"]
    Web --> PDF["Server PDF Export (<= 4 pages)"]
```

## Key Features (Phase 1 MVP)

- **Hard Age-Gate (`>= 18`) & UU PDP Controls:** Explicit consent (`Pasal 20`), automated-profiling objection (`Pasal 10`), JSON export & permanent deletion (`Pasal 16`), and non-clinical disclaimer (`UU 23/2022`).
- **Gap-Year Eligibility Engine:** Evaluates `UTBK-SNBT 2027` eligibility (graduation years 2025/2026, never passed SNBP previously, Paket C age <= 25 as of 1 July) vs `Mandiri PTN / PTS / D3–D4 Vocational`.
- **5-Layer Assessment:** Vocational interest (`RIASEC`), personality & academic fit (`Big Five IPIP` + grades), values & trade-offs (`Work Values` + `Wealth–Autonomy–Meaning`), adaptability/self-efficacy, and labor-market + AI-resilience (`P1–P4`).
- **Transparent Portfolio (Anti-Popularity Bias):** Returns 5 pathways (2 Primary, 2 Adjacent, 1 Long-Tail) with interactive `What-If` simulation, source citations, and data timestamps.
- **Reality-Test Checklist & PDF Report:** Actionable `Explore / Experience / Think` missions plus a concise downloadable PDF (<= 4 A4 pages) for family discussions.
- **Freemium One-Time Unlock:** Free L1 snapshot + 1 full card; one-time QRIS/VA payment unlocks all 5 cards, `What-If`, full checklist, and PDF export.

## Prerequisites

- **Node.js** `>= 20.11.0` (LTS)
- **npm** `>= 10.0.0`
- **PostgreSQL** `>= 15` (local Docker or managed Neon/Supabase)
- **Git** `>= 2.40`
- **OS:** Windows (PowerShell), macOS, or Linux

## Installation & Quick Start

> Start local PostgreSQL 16 via `docker compose up -d` (once Docker Desktop is running), then apply migrations and seed the `starter-v2026.12.1` dataset. Full walkthrough in [docs/tutorials/01-local-setup-and-first-run.md](docs/tutorials/01-local-setup-and-first-run.md).

```powershell
# 1. Scaffold Next.js App Router inside this directory (keep docs/, AGENTS.md, README.md)
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

# 2. Install core dependencies
npm install drizzle-orm pg zod @react-pdf/renderer lucide-react
npm install -D drizzle-kit tsx vitest @vitejs/plugin-react @playwright/test @types/pg

# 3. Configure local environment
Copy-Item .env.example .env.local

# 4. Run database migrations & seed curated crosswalk dataset
npm run db:migrate; npm run db:seed

# 5. Start development server
npm run dev
```

Open `http://localhost:3000` in your browser.

## Environment Variables

Copy [.env.example](.env.example) to `.env.local` and supply local values. Never commit `.env.local`.

| Variable | Description | Type | Default | Required |
| :--- | :--- | :--- | :--- | :---: |
| `DATABASE_URL` | PostgreSQL connection string | `string (URI)` | — | Yes |
| `APP_URL` | Public base URL of the Next.js app | `string (URL)` | `http://localhost:3000` | Yes |
| `SESSION_SECRET` | Secret for signed session cookies (`>= 32` bytes base64) | `string` | — | Yes |
| `PII_ENCRYPTION_KEY` | 32-byte base64 key for AES-256-GCM field encryption | `string` | — | Yes |
| `OTP_PROVIDER` | Email/OTP delivery adapter (`console` in dev, `resend` in prod) | `enum` | `console` | Yes |
| `RESEND_API_KEY` | API key for transactional OTP & PDF emails | `string` | — | Prod |
| `PAYMENT_PROVIDER` | Payment gateway adapter (`mock` in dev, `midtrans` or `xendit` in prod) | `enum` | `mock` | Yes |
| `PAYMENT_SERVER_KEY` | Payment gateway server secret key | `string` | — | Prod |
| `PAYMENT_WEBHOOK_SECRET` | HMAC secret for verifying payment webhook signatures | `string` | — | Prod |
| `ADMISSION_RULES_YEAR` | Active SNPMB eligibility ruleset year | `integer` | `2027` | Yes |
| `SCORING_VERSION` | Active deterministic MCDA ruleset version | `string` | `2.0.0` | Yes |

## Usage

Once `src/features/admissions/rules/2027.ts` and `src/lib/scoring/` are implemented, invoke the pure domain modules directly without database or LLM side effects:

```typescript
import { computeEligibility2027 } from "@/features/admissions/rules/2027";
import { scorePathways } from "@/lib/scoring";

const eligibility = computeEligibility2027({
  pathwayStatus: "GAP_YEAR",
  schoolType: "SMA",
  graduationYear: 2026,
  passedSnbpPreviously: false,
  ageOnJuly1: 19,
});
// => { snbtEligible: true, allowedChannels: ["UTBK_SNBT", "MANDIRI_PTN", "PTS", "VOCATIONAL_D3_D4"] }

const portfolio = scorePathways(
  { ...studentProfile, eligibility },
  occupations,
  studyPrograms,
  { scoringVersion: "2.0.0" },
);
// => Returns exactly 5 pathways: 2 PRIMARY_FIT, 2 ADJACENT_PIVOT, 1 LONG_TAIL
```

## Project Structure

```text
petarah/
├── AGENTS.md                 # AI coding agent constitution
├── CLAUDE.md                 # Bridge pointer (@AGENTS.md)
├── README.md                 # Project front door & onboarding
├── .env.example              # Safe environment variable template
└── docs/
    ├── index.md              # Diataxis documentation hub
    ├── prd/                  # Phase 1 MVP PRD v2.0 & Phase 2 SMA blueprint
    ├── architecture/         # C4 diagrams & ADRs (0001–0003)
    ├── reference/            # Scoring math, DB schema, compliance, brand tokens
    ├── api/                  # REST docs & OpenAPI 3.1.0 spec
    ├── tutorials/            # Bootstrap & first-run walkthrough
    ├── how-to/               # Dataset curation, fairness audit, UU PDP runbook
    └── research/             # Original Bahasa Indonesia 5-layer research dossier
```

## Testing

```powershell
# Single unit test (run first during development)
npx vitest run src/lib/scoring/__tests__/mcda.test.ts

# Single E2E spec
npx playwright test tests/e2e/age-gate.spec.ts

# Lint, typecheck, and production build
npm run lint; npx tsc --noEmit; npm run build

# Full test suite (pre-PR verification)
npm test; npx playwright test
```

## Contributing

1. Read [AGENTS.md](AGENTS.md) and [docs/reference/compliance-and-ethics.md](docs/reference/compliance-and-ethics.md) before making changes.
2. Branch from `main` using `<prefix>/<issue-or-slug>` (`feat`, `fix`, `refactor`, `docs`, `test`, `chore`).
3. Follow Conventional Commits (`<type>(<scope>): <imperative summary>`), keep PRs under 400 LOC, and run targeted tests + fairness audits when touching `src/lib/scoring/`.

## Documentation Portal

Full specs follow the **Diataxis** structure — start at [docs/index.md](docs/index.md):

- **Product:** [PRD v2.0 (18–20 Gap-Year MVP)](docs/prd/mvp-v2-gapyear.md) · [Phase 2 Blueprint (SMA & B2B2C)](docs/prd/phase-2-sma-b2b2c.md)
- **Architecture:** [System Overview (C4)](docs/architecture/system-overview.md) · [ADRs](docs/architecture/adr/0001-phase1-gapyear-adults-wedge.md)
- **Reference:** [Scoring Engine](docs/reference/scoring-engine.md) · [Data Schema](docs/reference/data-schema.md) · [Compliance & Ethics](docs/reference/compliance-and-ethics.md) · [Brand Identity](docs/reference/brand-identity.md)
- **API:** [REST Endpoints](docs/api/endpoints.md) · [OpenAPI 3.1](docs/api/openapi.yaml)
- **Guides:** [Local Setup Tutorial](docs/tutorials/01-local-setup-and-first-run.md) · [Curate Crosswalk](docs/how-to/curate-crosswalk-dataset.md) · [Fairness Audit](docs/how-to/run-fairness-and-bias-audit.md) · [UU PDP Operations](docs/how-to/handle-uu-pdp-requests.md)
- **AI Agents:** [AGENTS.md](AGENTS.md)

## License & Data Attribution

- **Source Code License:** **GNU Affero General Public License v3.0 (`AGPL-3.0-only`)** — Copyright (C) 2026 Ahmad Nawawi. See [LICENSE](LICENSE) for full terms. Third-party occupational datasets below remain under their respective licenses (`CC BY 4.0`).
- **Occupational Data Attribution (Required):** Petarah incorporates occupational taxonomy data derived from **O\*NET** (*U.S. Department of Labor, Employment and Training Administration, USDOL/ETA*) and **ESCO** (*European Commission*), used under **Creative Commons Attribution 4.0 International (CC BY 4.0)**. Public UI pages and exported PDFs must display this attribution.
- **Indonesian Public References:** BPS Sakernas, Kemnaker *Critical Occupation List* & Peta Okupasi Nasional, Kemdiktisaintek Open Data (`data.kemdiktisaintek.go.id`), and SNPMB official eligibility rules.
