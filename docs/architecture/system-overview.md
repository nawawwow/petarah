---
title: System Overview & Architecture
description: C4 architectural overview, Next.js App Router boundaries, security layers, and runtime flows for Petarah Phase 1 MVP.
sidebar_position: 1
---

# System Overview & Architecture

Petarah Phase 1 MVP is engineered as a **modular monolith** built on **Next.js (App Router, TypeScript `strict: true`)** and **PostgreSQL**, optimizing for simplicity, strict server-side security boundaries, and deterministic scoring reproducibility.

## 1. C4 Level 1 — System Context

```mermaid
flowchart TB
    User["Gap-Year / Prospective Student (18-20)"]
    Minor["Minor Visitor (< 18)"]
    App["Petarah Web Platform (Next.js PWA)"]
    Pay["Payment Gateway (Midtrans / Xendit)"]
    Email["Transactional Email (Resend)"]
    OpenData["Curated Open Data (O*NET, ESCO, COL RI, Kemdiktisaintek)"]

    User -->|"Assess, simulate What-If, pay, export PDF"| App
    Minor -->|"Age-gate redirect -> waitlist email only"| App
    App -->|"Create QRIS/VA checkout"| Pay
    Pay -->|"HMAC-signed webhook (PAID)"| App
    App -->|"OTP login & PDF links"| Email
    OpenData -.->|"Offline curated versioned seed"| App
```

## 2. C4 Level 2 — Containers

```mermaid
flowchart LR
    Browser["Mobile-First Browser / PWA"] --> Edge["Next.js App Router (SSR / RSC)"]
    Edge --> API["Route Handlers (/api/v1/*)"]
    API --> Core["Pure Domain Core (src/lib/scoring, src/features/admissions/rules)"]
    API --> Crypto["Field Crypto (AES-256-GCM) & Session Auth"]
    API --> PDF["Server PDF Generator (@react-pdf/renderer)"]
    API --> DB[("PostgreSQL 15+ (Drizzle ORM)")]
    API --> PG["Payment Adapter Interface"]
    API --> Mail["OTP / Email Adapter Interface"]
```

## 3. Feature-Slice Directory Boundaries (Planned `src/`)

```text
src/
├── app/
│   ├── (marketing)/              # Landing page, methodology, data sources, privacy policy
│   ├── (auth)/                   # Register (age-gate), OTP verify, login, waitlist (<18)
│   ├── (app)/                    # Authenticated flows: onboarding, assessment, results, reality-test, privacy
│   └── api/v1/                   # REST route handlers matching docs/api/openapi.yaml
├── features/
│   ├── onboarding/               # Hard age-gate & UU PDP Pasal 20 consent
│   ├── admissions/               # SNPMB 2027 ruleset engine & UI
│   ├── assessment/               # 5-layer modular form, auto-save, straight-lining detector
│   ├── results/                  # 5-path portfolio, P1-P4 shield cards, What-If client preview
│   ├── reality-test/             # OECD Explore/Experience/Think missions & reflection notes
│   ├── payments/                 # Order lifecycle, QRIS/VA adapter, idempotent webhook handler
│   └── privacy/                  # Pasal 10 objection ticket, Pasal 16 JSON export & erasure job
├── lib/
│   ├── scoring/                  # PURE TypeScript Weighted MCDA engine (no I/O, no LLM, 100% unit-tested)
│   ├── crypto/                   # AES-256-GCM encrypt/decrypt helpers + HMAC verification
│   ├── env.ts                    # Zod-validated environment configuration (fail-fast at startup)
│   └── errors.ts                 # RFC 9457 Problem Details error builders
├── components/ui/                # Accessible design-token UI primitives (WCAG 2.1 AA)
└── db/
    ├── schema.ts                 # Drizzle PostgreSQL schema
    ├── migrations/               # Generated SQL migrations (never hand-edit applied files)
    └── seeds/                    # Versioned O*NET/ESCO/COL/StudyProgram seed scripts
```

## 4. Critical Architectural Rules

- **Zero I/O inside `src/lib/scoring/`:** Scoring accepts plain typed inputs (`StudentProfile`, `OccupationRecord[]`, `StudyProgramRecord[]`, `ScoringWeights`) and returns deterministic outputs so Vitest runs fast and CI fairness audits execute without a database.
- **No PII in Client State or Logs:** Encrypt `email` and `date_of_birth` at rest (`AES-256-GCM`) and store keyed HMAC hashes (`email_hash`) for lookups. Structured server logs must redact PII fields.
- **Adapter Pattern for External Services:** Both `OTP_PROVIDER` (`console` vs `resend`) and `PAYMENT_PROVIDER` (`mock` vs `midtrans`/`xendit`) sit behind clean interfaces so local dev and E2E tests run offline with zero external credentials.
- **Server-Side Authorization Everywhere:** Every `/api/v1/*` handler verifies session cookie validity, age-gate `ACTIVE` status, and resource ownership (`row.user_id === session.userId`) before reading or writing data.

## 5. Related ADRs

- [ADR-0001: Launch Phase 1 for Gap-Year Adults (18–20)](adr/0001-phase1-gapyear-adults-wedge.md)
- [ADR-0002: Deterministic Weighted MCDA Over Black-Box LLM Ranking](adr/0002-deterministic-mcda-over-llm.md)
- [ADR-0003: Next.js App Router, PostgreSQL, and Drizzle ORM](adr/0003-nextjs-postgres-drizzle-stack.md)
