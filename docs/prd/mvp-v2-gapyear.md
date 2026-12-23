---
title: PRD v2.0 — Petarah Phase 1 MVP (Gap-Year & Young Adults 18–20)
description: Product Requirements Document for Petarah Phase 1 MVP including problem statement, personas, KPIs, MoSCoW scope, Non-Goals, and Given/When/Then acceptance criteria.
sidebar_position: 1
---

# PRD v2.0 — Petarah Phase 1 MVP (Ages 18–20 / Gap-Year)

| Field | Value |
| :--- | :--- |
| **Product** | **Petarah** — *"Peta arah menuju masa depan."* |
| **Version** | `v2.0` (Phase 1 Wedge: Adults `>= 18` years, B2C Freemium) |
| **Date** | 2026-12-23 |
| **Status** | Ready for Phase 0 Validation, DPIA Review, & Sprint Planning |
| **Target Build Window** | 10–12 weeks (MVP) |
| **Deferred Blueprint** | [Phase 2: High School `< 18` & B2B2C Schools](phase-2-sma-b2b2c.md) |

---

## 1. Problem Statement & Business Value

### 1.1 Validated Problems (No Myths)

> **Evidence Note:** Popular claims such as *"87% of Indonesian university students pick the wrong major"* (IDF / ICCN 2017 grey literature) are **excluded** as core factual proof due to non-transparent sampling and self-report hindsight bias. Petarah anchors its problem statement in Tier-1 primary evidence:

1. **Costly Second Chances for Gap-Year Graduates:** Students who miss `UTBK-SNBT` or delay university face 1–2 years of opportunity cost and family tuition risk if they choose poorly again.
2. **Unchecked Admissions Eligibility Rules:** Under official `snpmb.id` rules, `UTBK-SNBT` gap-year eligibility covers only the **3 most recent graduation years** (for 2027: **2025 & 2026**; 2024 and earlier are excluded), bars anyone who **previously passed `SNBP`**, and caps `Paket C` equivalency age at **25 years** (as of 1 July). Standard interest quizzes ignore these hard constraints.
3. **Labor-Market Mismatch & AI Disruption (2027–2032):** Indonesia's `BPS Sakernas August 2025` reports the highest open unemployment (`TPT`) among **SMK (8.63%)**, **SMA (6.88%)**, and **University (5.39%)** graduates vs **4.85%** national average. Globally, **WEF *Future of Jobs Report 2027*** (Dec 3, 2026) projects **40% core skill disruption** in 5 years, **AI literacy** at #1, and **24% of employers** expecting lower demand for traditional programming skills.
4. **Post-Graduation Guidance Vacuum:** After leaving school, alumni lose access to `Guru BK`. Relying on ungrounded LLM chatbots creates *predictive-authority bias* (arXiv `2603.28944v2`, `N = 1,305`: `> 40%` defer to AI predictions, increasing odds of forgoing guaranteed rewards by `3.39x`).

### 1.2 Unique Value Proposition (UVP)

Petarah is the only Indonesian career-and-major decision platform built for young adults that combines **5 validated measurement layers**, **deterministic transparent scoring (`Weighted MCDA`)**, **hard `SNPMB 2027` eligibility filtering**, **human-shield AI resilience (`P1–P4`)**, and **actionable `Reality-Test` missions**—with zero sponsored university rankings (`pay-to-rank`).

### 1.3 Primary Personas (All Aged `>= 18`)

| Persona | Profile | Jobs-to-be-Done (JTBD) | Pain Points | Estimated WTP |
| :--- | :--- | :--- | :--- | :--- |
| **P1 — Dimas** (*Academic Gap-Year*, 18–20) | Graduated SMA/MA in 2025/2026; missed SNBT or delayed enrollment. | Validate 3–5 majors matching self, eligible for SNBT/Mandiri, and resilient through 2031+. | Fear of wasting another year; family pressure; conflicting online advice. | IDR 49k–79k (one-time) |
| **P2 — Rani** (*SMK Vocational vs S1*, 18–20) | Graduated SMK in 2025/2026; worked short gigs; weighing S1 vs D4/D3/certification. | Compare practical vocational routes vs academic degrees realistically by cost, time, and labor demand. | Most tools assume S1/PTN only; scarce vocational comparison data. | IDR 49k–79k (one-time) |
| **P3 — Fajar** (*Undecided Year-1 Student*, 18–20) | Enrolled semester 1–2 (may have passed SNBP previously — barred from SNBT). | Decide objectively whether to stay & pivot skills or restart via Mandiri/PTS. | Sunk-cost anxiety; unaware of adjacent careers from current degree. | IDR 79k–99k (one-time) |

### 1.4 Business Model (Phase 1 Hypotheses)

- **Free Tier:** Age-gate + `SNPMB 2027` eligibility check + Layer 1 `RIASEC` snapshot + **1 unlocked Primary pathway card**.
- **One-Time Unlock (Hypothesis: IDR 49,000–79,000 / assessment cycle, QRIS & VA):** All **5 pathway cards**, interactive `What-If` (`Wealth–Autonomy–Meaning`), `P1–P4` AI-resilience details, full `Reality-Test Checklist`, and downloadable **PDF Summary** (<= 4 A4 pages).
- **Neutrality Rule:** Zero `pay-to-rank` sponsorships from universities or tutoring vendors.

### 1.5 Success Metrics (6 Months Post-Launch)

| Type | Metric | Definition | Initial Target |
| :--- | :--- | :--- | :--- |
| **North Star (NSM)** | Validated Decisions | Unique users completing all 5 layers **AND** `>= 1` Reality-Test mission + saved 3–5 pathway portfolio | `>= 1,500` users |
| **Activation** | Assessment Completion Rate | % starting Layer 1 who reach generated 5-path results | `>= 72%` |
| **Monetization** | Free-to-Paid Conversion | % completing Layer 1 who purchase One-Time Unlock | `4%–8%` *(hypothesis)* |
| **Outcome** | Career Decision Clarity Delta | Pre vs 30-day post self-efficacy score delta (benchmarked against Whiston et al., `d = 0.352–0.452`) | `>= +0.35 SD` |
| **Guardrail (Legal)** | Age-Gate Compliance | % active accounts confirming age `>= 18` + `UU PDP Pasal 20` consent | **100%** (P0 if `< 100%`) |
| **Guardrail (Bias)** | Top-10 Concentration Share | % Rank #1 recommendations falling inside national top-10 popular majors | `<= 30%` |
| **Guardrail (Fairness)** | Intersectional Parity Gap | Max score/recommendation disparity across `gender x region x school_type` | `<= 10 pp` |
| **Guardrail (Quality)** | Low-Confidence Rate | % sessions flagged `LOW_VARIANCE` or `TOO_FAST` | `< 12%` |

---

## 2. MoSCoW Prioritization & Explicit Non-Goals

### 2.1 MoSCoW Feature Scope (Phase 1 MVP)

| Priority | ID | Feature | Rationale |
| :--- | :--- | :--- | :--- |
| **MUST** | `M1` | Hard Age-Gate (`>= 18`) + `< 18` waitlist + explicit `UU PDP Pasal 20` consent | Eliminates child-data complexity (`Pasal 25`) while capturing Phase 2 waitlist legally. |
| **MUST** | `M2` | Gap-Year Admissions Eligibility Engine (`SNPMB 2027` ruleset) | Immediate differentiator vs generic quizzes. |
| **MUST** | `M3` | 5-Layer Modular Assessment + auto-save + `UU 23/2022` disclaimer + straight-lining detection | Core psychometric & quality-control foundation. |
| **MUST** | `M4` | Deterministic Weighted MCDA Engine + curated **120–150 study programs** & **150–200 occupations** | Reproducible, auditable, grounded in `O*NET`/`ESCO` CC BY 4.0 + `COL RI` + `P1–P4`. |
| **MUST** | `M5` | 5-Path Portfolio (2 Primary, 2 Adjacent, 1 Long-Tail) + Explainable Cards + `What-If` (`W-A-M`) | Prevents single-destiny & popularity bias. |
| **MUST** | `M6` | `Reality-Test Checklist` (`Explore/Experience/Think`) + PDF Summary Export (`<= 4` A4 pages) | Turns scores into verified action & family-discussion artifact. |
| **MUST** | `M7` | `UU PDP` Subject Rights (`Pasal 10` objection, `Pasal 16` JSON export & permanent delete) | Mandatory legal compliance. |
| **MUST** | `M8` | One-Time Unlock Payment (QRIS/VA adapter, HMAC webhook, idempotency) | Validates real willingness to pay from day 1. |
| **SHOULD** | `S1` | Extended Program Filters (PTN/PTS/Polytechnic, tuition band, province) | Crucial for budget & geographic barriers (`SCCT`). |
| **SHOULD** | `S2` | Undecided Year-1 Mode (stay + pivot skills vs restart via Mandiri/PTS) | Serves Persona P3 cleanly without credit-transfer logic. |
| **SHOULD** | `S3` | Time-limited Read-Only Share Link (for parents/mentors) | Optional voluntary sharing without separate parent accounts. |
| **COULD** | `C1` | Grounded RAG Q&A Assistant (catalog-only citations, zero authoritative predictions) | Exploratory UX without hallucination risk. |
| **COULD** | `C2` | 6-Month Re-assessment Longitudinal Tracker | Tracks malleable adaptability growth over time. |
| **WON'T** | `W1` | `< 18` user accounts & parental-consent OTP workflow | Deferred to [Phase 2](phase-2-sma-b2b2c.md). |
| **WON'T** | `W2` | Guru BK dashboard, multi-tenant school admin, & `BOSP/SIPLah` billing | Deferred to [Phase 2](phase-2-sma-b2b2c.md). |
| **WON'T** | `W3` | CV parsing & mid-career switcher skill-gap audit (ages 25–35) | Distinct problem domain; avoids scope creep. |
| **WON'T** | `W4` | Clinical psychological diagnosis, official IQ test, & `SNBT` admission probability % | Regulatory risk (`UU 23/2022`) & misleading claims. |

### 2.2 Explicit Non-Goals (Phase 1)

1. **No `< 18` Assessment Storage:** Minor visitors see a Phase 2 waitlist notice only (optional email with consent); zero birthdates or assessment rows are stored.
2. **Not a Job Board or Experienced-Worker Pivot Tool:** No job applications, resume builders, or multi-year work-history matching.
3. **Not a University Credit-Transfer Calculator:** P3 users get pathway comparison only, not official `SKS` equivalence.
4. **Not an Admission-Odds Predictor:** No claims like `"78% chance admitted to UI"`.
5. **Not a Tutoring/Tryout Marketplace:** No `UTBK` courses, videos, tryouts, or `pay-to-rank` campus ads.
6. **No MBTI or Pseudoscience:** No MBTI 16-types, blood-type, zodiac, or VAK learning-style major matching.
7. **No Unauthorized Scraping:** No scraping of `PDDikti` behind `reCAPTCHA` or rate limits.
8. **No Black-Box LLM Ranking:** LLMs never compute ranks, modify weights, or train on user data.

---

## 3. Core Flows & Acceptance Criteria (`Given / When / Then`)

### FR-01 — Onboarding, Hard Age-Gate (`>= 18`), & `UU PDP Pasal 20` Consent (`M1`)

- **AC-01.1 (Block minors with zero PII retention):**
  - **Given** a visitor enters a birthdate yielding age `< 18` relative to server time in `Asia/Jakarta`,
  - **When** they click *"Lanjutkan"*,
  - **Then** the system creates **zero** rows in `users`, does **not** persist the birthdate, renders the Phase 2 waitlist page (optional email-only opt-in), and rejects any direct call to `POST /api/v1/assessments/*` with `HTTP 401` or `403`.
- **AC-01.2 (Register eligible adult `>= 18`):**
  - **Given** a visitor enters a birthdate yielding age `>= 18` (including exactly 18 today),
  - **When** they check the explicit `UU PDP Pasal 20(2)(a)` consent box and verify email OTP,
  - **Then** the system creates an `ACTIVE` user, writes an immutable consent record (`consent_version`, `accepted_at`, `ip_hash`), and redirects to `/onboarding/pathway` within `3 seconds`.

### FR-02 — Gap-Year Admissions Eligibility Check (`M2`)

- **AC-02.1 (`UTBK-SNBT 2027` eligible):**
  - **Given** `pathway_status = GAP_YEAR`, `graduation_year` in `{2025, 2026}`, `school_type` in `{SMA, MA, SMK, MAK}`, and `passed_snbp_previously = false`,
  - **When** the user saves their admission profile,
  - **Then** the system sets `snbt_eligible = true`, lists available pathways `{UTBK-SNBT 2027, Mandiri PTN, PTS, Politeknik D3/D4}`, and displays a reminder to create a new `SNPMB` account and prepare the physical diploma (`ijazah`).
- **AC-02.2 (`UTBK-SNBT 2027` ineligible — graduation window or prior SNBP):**
  - **Given** `graduation_year <= 2024` **OR** `passed_snbp_previously = true`,
  - **When** the user saves their admission profile,
  - **Then** the system sets `snbt_eligible = false`, displays the exact `snpmb.id` rule reason, and filters recommended entry channels to `{Mandiri PTN (policy-dependent), PTS, D3/D4 Vocational, Certifications}` without removing matching career fields.
- **AC-02.3 (`Paket C` age cap):**
  - **Given** `school_type = PAKET_C` and computed age on `2027-07-01` is `> 25`,
  - **When** the user saves their admission profile,
  - **Then** the system sets `snbt_eligible = false` with the 25-year equivalency rule explanation and shows alternative `PTS / Open University / Certification` channels.

### FR-03 — 5-Layer Modular Assessment & Data Quality (`M3`)

- **AC-03.1 (Non-clinical disclaimer gate — `UU 23/2022`):**
  - **Given** an `ACTIVE` user visits `/assessment/start` for the first time,
  - **When** the page loads,
  - **Then** the *"Mulai Asesmen"* button stays disabled until the user checks acknowledgment that results are non-clinical career-exploration support (not diagnosis or placement guarantee).
- **AC-03.2 (Auto-save & resume across flaky connections):**
  - **Given** a user answers 15 of 30 items in Part 1 (`RIASEC`),
  - **When** the network drops or browser closes and reopens within 30 days,
  - **Then** all confirmed answers restore intact with loss of at most `<= 1` unconfirmed item.
- **AC-03.3 (Straight-lining & speed anomaly detection):**
  - **Given** a user submits a Likert section with variance `= 0` (all identical answers) **OR** mean response time `< 0.8s/item`,
  - **When** they click *"Lanjut"*,
  - **Then** a soft warning modal offers *"Perbaiki Jawaban"* or *"Lanjut dengan Catatan Keyakinan Rendah"*; continuing sets `quality_flag` and displays **"Keyakinan Profil: Rendah"** on the final report.
- **AC-03.4 (`Wealth–Autonomy–Meaning` weight validation):**
  - **Given** the user is on the `W-A-M` trade-off step,
  - **When** `wealth_w + autonomy_w + meaning_w != 100`,
  - **Then** submission stays locked with real-time delta feedback and a one-click *"Normalkan ke 100%"* control.

### FR-04 — Deterministic Matching, Portfolio & Freemium Paywall (`M4`, `M5`, `M8`)

- **AC-04.1 (Determinism & latency SLA):**
  - **Given** two calls to `POST /api/v1/recommendations/compute` with identical `assessment_session_id` and `scoring_version`,
  - **When** computation finishes,
  - **Then** item order and every score match identically to 2 decimals (`|delta| = 0.00`) within **p95 <= 1,500 ms**.
- **AC-04.2 (5-path portfolio & anti-popularity rule):**
  - **Given** a completed 5-layer session,
  - **When** recommendations are generated,
  - **Then** the result contains **exact count = 5** pathways: `2 Primary Fit`, `2 Adjacent Pivot` (`skills overlap >= 40%`), and `1 Long-Tail Exploration` (outside top-10 popular national majors, with `total_score >= 60`). For `SMK` or `GAP_YEAR`, at least `1` card includes a `D3/D4/Polytechnic` option.
- **AC-04.3 (Freemium paywall boundaries):**
  - **Given** `unlock_status = FREE`,
  - **When** the user views `/results`,
  - **Then** the UI exposes Layer 1 `RIASEC` summary, eligibility status, and **1 full Primary card**; the remaining 4 cards, `What-If` sliders, full `Reality-Test`, and PDF export display a transparent one-time unlock price (`no hidden subscription`).
- **AC-04.4 (Idempotent payment webhook unlock):**
  - **Given** a user completes QRIS/VA checkout,
  - **When** the server receives a valid HMAC-signed `PAID/SETTLEMENT` webhook,
  - **Then** the order transitions atomically to `PAID`, all 5 cards/`What-If`/`Reality-Test`/PDF unlock within `<= 5 seconds`, and duplicate webhook deliveries produce zero double-credits or errors.
- **AC-04.5 (Partial labor-market data renormalization):**
  - **Given** an occupation lacks local Indonesian median-pay data,
  - **When** `market_score` is computed,
  - **Then** available market signals are renormalized (never imputed as `0` or fabricated), and the card displays `"Data Gaji Lokal Belum Tersedia — Referensi Tren Permintaan Global/COL"`.

### FR-05 — Explainable Cards, AI Shields (`P1–P4`), & `What-If` Simulation (`M5`)

- **AC-05.1 (Mandatory transparency elements):**
  - **Given** a user opens any unlocked pathway detail card,
  - **When** the drawer/page renders,
  - **Then** it shows: (1) 6-component score breakdown, (2) 4 human-shield AI factors (`P1` Interpersonal, `P2` Regulatory/Fiduciary, `P3` Physical Presence, `P4` Crisis/Exception) with risk band (never `"100% aman AI"`), (3) 2–3 fit strengths + 1–2 gaps/risks, and (4) source attribution + dataset update date.
- **AC-05.2 (Non-destructive `What-If` simulation):**
  - **Given** a `PAID` user adjusts `W-A-M` sliders on `/results`,
  - **When** the sliders settle,
  - **Then** ranks and score deltas update in `<= 500 ms` with a visible **"Mode Simulasi"** badge and do **not** overwrite saved answers unless the user explicitly clicks *"Simpan Preferensi"*.

### FR-06 — `Reality-Test Checklist` & PDF Export (`M6`)

- **AC-06.1 (Actionable missions from saved portfolio):**
  - **Given** a `PAID` user saves `>= 3` pathways to their portfolio,
  - **When** they open `/reality-test`,
  - **Then** at least 3 missions render (`1 Explore` with 5 practitioner interview prompts, `1 Experience` with a 1–2 week AI-augmented mini-project, `1 Think` checking tuition/accreditation/entry path), supporting `TODO / IN_PROGRESS / DONE` and reflection notes.
- **AC-06.2 (PDF summary constraints & attributions):**
  - **Given** a `PAID` user clicks *"Unduh PDF Ringkasan"*,
  - **When** export finishes,
  - **Then** the PDF generates in `<= 5 seconds`, is `<= 2 MB`, contains `<= 4` A4 pages, includes the 5-layer profile, 3–5 pathways + eligibility, `P1–P4` shields, Reality-Test missions, `UU 23/2022` disclaimer, and **O\*NET / ESCO CC BY 4.0** attribution.

### FR-07 — `UU PDP` Subject Rights (`M7`)

- **AC-07.1 (Automated-profiling objection — `Pasal 10`):**
  - **Given** an authenticated user clicks *"Ajukan Keberatan Pemrofilan Otomatis"* in `/settings/privacy`,
  - **When** confirmed,
  - **Then** the system logs `data_right_requests` (`type = AUTOMATED_PROFILING_OBJECTION`), hides automated scores if requested, displays the transparent scoring formula with a human-review/feedback channel, and returns a unique ticket ID.
- **AC-07.2 (JSON export & permanent account deletion — `Pasal 16(2)(g)`):**
  - **Given** an authenticated user re-verifies with OTP,
  - **When** they request *"Unduh Data Saya"* or *"Hapus Akun Permanen"*,
  - **Then** export returns structured JSON in `<= 10 seconds`; deletion immediately revokes login and queues hard erasure of PII, birthdates, answers, and stored PDFs within `<= 7 business days` (retaining only legally mandated tax invoices and anonymized aggregates).

---

## 4. Non-Functional Requirements (NFR)

- **Performance:** Mobile FCP `<= 2.0s` on throttled 4G / 360px viewport; scoring API `p95 <= 1.5s`.
- **Accessibility:** WCAG 2.1 AA (`>= 4.5:1` text contrast), full keyboard navigation, Bahasa Indonesia UI copy at Grade-10 readability.
- **Security & Privacy:** TLS 1.3; `AES-256-GCM` field-level encryption for PII (`email`, `date_of_birth`, assessment payloads); `DPIA` (`UU PDP Pasal 34`) signed off before public beta; breach notification runbook `<= 72 hours` (`Pasal 46`).
- **Auditability & Fairness:** Persist `scoring_version` & `dataset_version` on every recommendation; CI synthetic intersectional fairness audit (`gender x region x school_type`) must pass `<= 10 pp` disparity.

---

## 5. Phase 0 Go/No-Go Gate (Weeks 1–3)

Before writing paid-checkout code, interview **20 target users** (`gap-year` + `SMK`) using a manual concierge PDF report:
- **Go:** `>= 30%` rate the 5-layer report meaningfully clearer than asking a free chatbot, **AND** `>= 2` pilot users commit to paying IDR 49,000 for a full report.
- **Adjust:** If `< 30%`, iterate on report clarity, crosswalk accuracy, or `P1–P4` framing before scaling engineering.
