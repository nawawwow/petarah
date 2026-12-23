---
title: ADR-0001 — Launch Phase 1 for Gap-Year Adults (18–20)
description: Decision record explaining why Petarah starts with adults aged 18–20 instead of minor high school students and B2B2C schools.
sidebar_position: 1
---

# ADR-0001: Launch Phase 1 for Gap-Year Adults (18–20)

- **Status:** Accepted
- **Date:** 2026-12-23

## Context

Targeting active high school students (`< 18` years) requires strict child-data processing controls (`UU PDP Pasal 4(2)(e)` and `Pasal 25` parental consent OTP), multi-stakeholder B2B2C procurement (`Guru BK`, principals, `BOSP/SIPLah`), and immediate `Kepmendikdasmen No. 102/M/2025` subject-alignment filtering. Launching all of that before validating core matching quality and willingness to pay would extend MVP delivery to 16–20 weeks and add heavy sales cycles.

## Decision

Launch **Phase 1 MVP exclusively for adults aged `>= 18`** (core segment: **18–20 year-old gap-year graduates** from `SMA/MA/SMK/Paket C` and undecided Year-1 students) using a B2C freemium model (`One-Time Unlock`). Enforce a **hard age-gate** that refuses `< 18` account/assessment storage and offers an optional Phase 2 waitlist email only. Defer parental consent OTP, `Kepmendikdasmen 102/M/2025`, and `Guru BK` dashboards to Phase 2.

## Consequences

- **Positive:** Cuts MVP build time to 10–12 weeks; single user = decision maker = payer; faster psychometric validation (`n >= 300`); introduces a high-value `SNPMB 2027` gap-year eligibility checker.
- **Negative:** Lower average B2C purchasing power than mid-career workers; total addressable volume is smaller than active high school cohorts until Phase 2.
- **Compliance Reminder:** `UU PDP` `Pasal 10` (objection), `Pasal 16` (export/delete), `Pasal 20` (explicit consent), `Pasal 34` (DPIA), `Pasal 46` (72h breach notice), and `UU 23/2022` (non-clinical boundary) **still apply in full**.
