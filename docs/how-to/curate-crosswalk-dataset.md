---
title: How to Curate the Crosswalk Dataset
description: Operational guide for adding or updating occupations, study programs, COL RI tags, and P1–P4 AI-resilience scores safely and legally.
sidebar_position: 1
---

# How to Curate the Crosswalk Dataset

The `program_occupation_crosswalk` dataset (`>= 120` study programs x `>= 150` occupations) is Petarah's primary data moat. Follow these steps whenever updating records or bumping `dataset_version`.

## 1. Approved Sources Only

- **Occupational tasks, abilities & Work Values:** **O\*NET** (`CC BY 4.0`) and **ESCO** (`CC BY 4.0`). Preserve `onet_soc_code` / `esco_uri` and source citations.
- **Indonesian labor scarcity:** Kemnaker / Bappenas **Critical Occupation List (`COL RI`, 159 critical occupations)** & `KBJI`.
- **Study programs:** Open downloads from `data.kemdiktisaintek.go.id` or official Pusdatin API access. **Never scrape `PDDikti` behind `reCAPTCHA`.**
- **AI Exposure & outlook:** **WEF *Future of Jobs 2027***, **BLS OOH (2025–2035)**, and **ATE `P1–P4` rubric** (`arXiv:2604.00186v1`).

## 2. Step-by-Step Update Checklist

1. Create a feature branch (`chore/dataset-<version>`).
2. Edit versioned CSV/JSON seeds under `src/db/seeds/` (never mutate production rows directly by hand).
3. For every occupation, verify all 4 `P1–P4` boolean flags (`Interpersonal`, `Regulatory/Fiduciary`, `Physical Presence`, `Crisis/Exception`) with at least one peer reviewer (`Guru BK` or industry practitioner).
4. Set `local_median_pay_index = null` if verified Indonesian salary data is unavailable — **never** fill `0` or guessed numbers (the engine automatically renormalizes per `AC-04.5`).
5. Tag `is_top10_popular_national` accurately so the `LONG_TAIL` slot stays uncontaminated.
6. Set `data_updated_at` (`YYYY-MM-DD`) and increment `dataset_version` (e.g. `2026.12.2`).
7. Run seed validation tests & fairness audit before merging:

```powershell
npx vitest run src/db/seeds/__tests__/validate-crosswalk.test.ts
```

## 3. Attribution Verification

Confirm that every new row retains a non-empty `source_ref` so the UI detail card and exported PDF always show up-to-date citations and timestamps (`AC-05.1`, `AC-06.2`).
