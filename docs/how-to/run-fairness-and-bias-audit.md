---
title: How to Run Fairness & Bias Audits
description: Recipe for running intersectional fairness checks (gender x region x school type) and anti-popularity concentration audits before each scoring release.
sidebar_position: 2
---

# How to Run Fairness & Bias Audits

Every change to `scoring_version`, `dataset_version`, or MCDA weights must pass Petarah's fairness gate grounded in `arXiv:2612.17352v1` (*intersectional fairness*) and `arXiv:2612.05834v1` (*popularity bias*).

## 1. Test Dimensions

Run a synthetic cohort matrix holding aptitude/interests constant while varying intersectional attributes:

- **Region:** Java (`ID-JK`, `ID-JB`, `ID-JT`, `ID-JI`) vs Outside Java (`ID-SU`, `ID-SN`, `ID-KT`, `ID-PA`).
- **School Type:** `SMA`, `MA`, `SMK`, `MAK`, `PAKET_C`.
- **Budget Band:** `LOW`, `MID`, `HIGH`.
- **Gender tag (synthetic audit only; never used as an input weight in scoring!):** Verify zero unintended proxy drift via correlated profile features.

## 2. Passing Thresholds

| Audit Metric | Pass Threshold | Action on Failure |
| :--- | :---: | :--- |
| Max `S_total` parity gap across intersectional slices (identical psychometric inputs) | `<= 10 pp` | Inspect `S_Feasibility` budget/channel penalties and rebalance weights. |
| `Top-10 Popular Concentration Share` (Rank #1 share) | `<= 30%` | Audit `is_top10_popular_national` labels and `LONG_TAIL` slot threshold (`>= 60`). |
| `SMK / GAP_YEAR` vocational inclusion rate | `100%` (`>= 1` `D3/D4` card) | Fix crosswalk gaps linking top occupations to polytechnic/applied degrees. |
| Reproducibility delta (`2` identical runs) | `0.00` | Remove any non-deterministic sort or random seed inside `src/lib/scoring/`. |

## 3. Execution Command (Target Suite)

```powershell
npx vitest run src/lib/scoring/__tests__/fairness-audit.test.ts
```

Attach the generated JSON summary report to the Pull Request before bumping `SCORING_VERSION`.
