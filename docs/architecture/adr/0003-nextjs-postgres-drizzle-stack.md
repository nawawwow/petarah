---
title: ADR-0003 — Next.js App Router, PostgreSQL, and Drizzle ORM
description: Technology stack decision for Petarah Phase 1 MVP covering frontend, backend APIs, ORM, validation, testing, and PDF generation.
sidebar_position: 3
---

# ADR-0003: Next.js App Router, PostgreSQL, and Drizzle ORM

- **Status:** Accepted
- **Date:** 2026-12-23

## Context

Petarah needs fast mobile-first rendering on Indonesian 4G networks (`FCP <= 2.0s`), strong end-to-end TypeScript safety (`strict: true`), relational integrity for the `Occupation <-> StudyProgram` crosswalk, versioned SQL migrations, and simple deployment with minimal operational overhead for a lean team.

## Decision

- **Fullstack Framework:** Next.js (App Router, TypeScript `strict: true`) with Tailwind CSS v4.
- **Package Manager:** `npm` (aligned with repository/workstation defaults).
- **Database & ORM:** PostgreSQL `>= 15` with **Drizzle ORM** + `drizzle-kit` SQL migrations (explicit SQL control, lightweight serverless cold starts, strict TS inference).
- **Validation:** Zod for API payloads, scoring configs, and startup env vars.
- **PDF Rendering:** `@react-pdf/renderer` on server route handlers (no headless Chromium footprint, deterministic `<= 4` A4 pages).
- **Testing:** Vitest (unit/integration + fairness matrix CI) and Playwright (end-to-end acceptance tests `AC-01.1` through `AC-07.2`).

## Consequences

- **Positive:** Single codebase and language (TypeScript) across UI, API, MCDA engine, and DB schema; zero microservice sprawl; fast single-test loops.
- **Negative:** Heavy CPU work or future batch jobs (e.g., Phase 2 school PDF bulk exports) must eventually move to background queues/workers rather than synchronous HTTP routes.
