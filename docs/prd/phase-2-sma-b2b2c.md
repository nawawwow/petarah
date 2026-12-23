---
title: Phase 2 Blueprint — High School (< 18) & B2B2C Schools
description: Deferred roadmap describing how Petarah extends the Phase 1 core engine to high school students under 18 and Guru BK B2B2C school licensing.
sidebar_position: 2
---

# Phase 2 Blueprint — High School (`< 18`) & B2B2C Schools

> **Scope Notice:** Everything in this document is **explicitly out of scope for Phase 1 MVP**. Do not build these tables, routes, or billing integrations until Phase 1 reaches product-market fit and psychometric validation (`n >= 300`).

## Why Phase 2 Reuses ~100% of Phase 1 Core

Phase 1 delivers the reusable foundation: `5-layer assessment`, `Weighted MCDA engine`, `Prodi <-> Occupation crosswalk`, `P1–P4 AI-resilience rubric`, `Reality-Test Checklist`, `PDF export`, and `UU PDP Pasal 10/16` workflows. Phase 2 adds **three isolated additive modules**:

## Module A — Minor Protection & Parental Consent (`UU PDP Pasal 4(2)(e) & Pasal 25`)

- Replace Phase 1's `< 18` waitlist redirect with `PENDING_PARENTAL_CONSENT` account state.
- Send single-use `72-hour` OTP link to parent/guardian (`WhatsApp` or email) before persisting any assessment response.
- Store immutable `parental_consents` records (`user_id`, `guardian_contact_hash`, `consent_version`, `verified_at`, `ip_hash`).
- Support instant revocation (`REVOKED` -> erasure queue `<= 7 business days`).
- Add optional read-only parent summary view without exposing sensitive item-level personality responses.

## Module B — `Kepmendikdasmen No. 102/M/2025` Subject-Alignment Layer

- Map `Fase F` elective subjects (`Kelas XI–XII`, 4–5 subjects chosen by student) to `5 rumpun ilmu` supporting study programs for **SNBP & TKA** (replaces revoked `Kepmendikbudristek 345/M/2022`).
- Surface non-blocking badges (`"Perlu Penyesuaian Mapel Pendukung: Biologi / Kimia"`) when a high-fit major conflicts with current elective choices, offering adjacent linear majors or `SNBT` fallback paths.
- Handle `SMK/MAK` core vocational program subjects and `Projek Kreatif & Kewirausahaan` mapping per `Kepmendikdasmen 102/M/2025`.

## Module C — Guru BK Cohort Dashboard & B2B2C Procurement (`BOSP / SIPLah`)

- Multi-tenant `schools` table with strict RBAC (`COUNSELOR` role isolated to `school_id`, returning `HTTP 403` on cross-school queries, logged to `audit_logs`).
- Aggregate cohort views (`RIASEC` distribution, `Fase F` elective plans, `% Reality-Test completed`) and prioritized counseling alerts (bottom-quartile career-readiness score or `LOW_VARIANCE / TOO_FAST` flags).
- Target pricing hypothesis: `IDR 15,000–35,000 / student / year` or school bundle, aligned with `Dana BOSP` procurement guidelines (**Permendikdasmen No. 8 Tahun 2025**, planned in `RKAS/ARKAS` and procured via `SIPLah`).
- Target problem anchor: `Permendikbud No. 111 Tahun 2014` ideal ratio `1 Guru BK : 150 students`.
