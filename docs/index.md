---
title: Petarah Documentation Hub
description: Complete Diataxis documentation index for building, operating, and scaling Petarah Phase 1 MVP.
sidebar_position: 1
---

# Petarah Documentation Hub

Welcome to the **Petarah** technical and product documentation portal. Petarah is an evidence-based 5-layer career and major/vocational matching platform launching with **Phase 1 MVP (ages 18–20, gap-year & prospective students)** in Indonesia.

All documentation follows the **Diataxis** separation framework so engineers, designers, product managers, and legal reviewers find what they need without mixing modalities.

## Quick Navigation by Quadrant

| Quadrant | Purpose | Documents |
| :--- | :--- | :--- |
| **Tutorials** | Step-by-step learning & first run | [01 Local Setup & First Run](tutorials/01-local-setup-and-first-run.md) |
| **How-To Guides** | Task-oriented operational recipes | [Curate Crosswalk Dataset](how-to/curate-crosswalk-dataset.md) · [Run Fairness & Bias Audit](how-to/run-fairness-and-bias-audit.md) · [Handle UU PDP Requests](how-to/handle-uu-pdp-requests.md) |
| **Reference** | Authoritative specs & contracts | [Scoring Engine](reference/scoring-engine.md) · [Data Schema](reference/data-schema.md) · [Compliance & Ethics](reference/compliance-and-ethics.md) · [Brand Identity](reference/brand-identity.md) · [API Endpoints](api/endpoints.md) · [OpenAPI 3.1](api/openapi.yaml) |
| **Explanation** | Strategy, architecture & rationale | [System Overview (C4)](architecture/system-overview.md) · [ADR-0001](architecture/adr/0001-phase1-gapyear-adults-wedge.md) · [ADR-0002](architecture/adr/0002-deterministic-mcda-over-llm.md) · [ADR-0003](architecture/adr/0003-nextjs-postgres-drizzle-stack.md) · [5-Layer Research Foundation (ID)](research/5-layer-framework-id.md) |

## Product Specifications

- **[PRD v2.0 — Phase 1 MVP (18–20 Gap-Year)](prd/mvp-v2-gapyear.md):** Active build specification, personas, business model, KPIs, MoSCoW scope, explicit Non-Goals, and testable `Given/When/Then` acceptance criteria (`AC-01.1` to `AC-07.2`).
- **[Phase 2 Blueprint — High School (`< 18`) & B2B2C Schools](prd/phase-2-sma-b2b2c.md):** Deferred expansion scope (`parental consent OTP`, `Kepmendikdasmen No. 102/M/2025`, Guru BK cohort dashboard, BOSP/SIPLah).

## Reading Order for New Contributors

1. Read [AGENTS.md](../AGENTS.md) for repo invariants, PowerShell commands, and safety boundaries.
2. Read [PRD v2.0](prd/mvp-v2-gapyear.md) to align on what **is** and **is not** in Phase 1.
3. Read [System Overview](architecture/system-overview.md) and [Scoring Engine](reference/scoring-engine.md).
4. Complete [01 Local Setup & First Run](tutorials/01-local-setup-and-first-run.md) to scaffold and verify your environment.
5. Before touching user data, read [Compliance & Ethics](reference/compliance-and-ethics.md).
