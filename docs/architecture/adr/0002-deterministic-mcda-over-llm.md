---
title: ADR-0002 — Deterministic Weighted MCDA Over Black-Box LLM Ranking
description: Decision record mandating pure deterministic multi-criteria scoring rather than LLM-generated career rankings.
sidebar_position: 2
---

# ADR-0002: Deterministic Weighted MCDA Over Black-Box LLM Ranking

- **Status:** Accepted
- **Date:** 2026-12-23

## Context

Three 2026 empirical studies warn against delegating career recommendation rankings to ungrounded LLMs:
1. **Predictive-authority bias** (`arXiv:2603.28944v2`, `N = 1,305`): `> 40%` defer to AI predictions even when wrong, reducing outcomes by `10.7–42.9%`.
2. **Popularity bias & hallucination** (`arXiv:2612.05834v1`, HAFAR): naive LLM profile augmentation boosts Average Recommendation Popularity by `+62.1` units and reduces long-tail coverage.
3. **Explainability & legal rights:** `UU PDP Pasal 10` grants users the right to understand and object to automated profiling decisions.

## Decision

Implement the entire recommendation pipeline as a **pure, versioned, deterministic Weighted MCDA engine** (`src/lib/scoring/`) with explicit normalized sub-scores, `P1–P4` human-shield AI penalties, renormalization for missing local salary values, and a hard **5-path portfolio quota** (`2 Primary`, `2 Adjacent`, `1 Long-Tail`). LLMs are strictly excluded from scoring, ranking, and user-data training.

## Consequences

- **Positive:** 100% reproducible (`|delta| = 0.00`), sub-1.5s latency, zero per-request LLM inference cost, transparent `What-If` simulation, and full auditability for `UU PDP Pasal 10`.
- **Negative:** Requires upfront human curation of the `StudyProgram <-> Occupation` crosswalk (`120–150` programs, `150–200` occupations) instead of relying on ad-hoc LLM prose.
