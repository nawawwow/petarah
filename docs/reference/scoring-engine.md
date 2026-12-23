---
title: Scoring Engine Specification (v2.0.0)
description: Exact Weighted MCDA formula, sub-score normalization, P1–P4 AI-resilience penalties, anti-popularity quota, missing-data renormalization, and SNPMB 2027 eligibility logic.
sidebar_position: 1
---

# Scoring Engine Specification (`scoring_version = "2.0.0"`)

Pure module target path: `src/lib/scoring/`. Must remain **100% deterministic**, side-effect free, and zero-LLM.

## 1. Master Weighted MCDA Formula

For user profile $u$, occupation $o$, and study program $p$, every component is normalized to `[0, 100]` before weighting:

$$S_{\text{total}}(u, o, p) = 0.20\,S_{\text{RIASEC}} + 0.20\,S_{\text{AbilityTrait}} + 0.15\,S_{\text{ValuesWAM}} + 0.20\,S_{\text{Market}} + 0.15\,S_{\text{AIResilience}} + 0.10\,S_{\text{Feasibility}}$$

Round displayed scores to 2 decimal places (`Math.round(x * 100) / 100`). Tie-break deterministically by: (1) higher `S_AIResilience`, (2) higher `S_Market`, (3) lexicographical `pathway_code`.

## 2. Sub-Score Definitions (`[0, 100]`)

| Component | Weight | Inputs | Calculation Rule |
| :--- | :---: | :--- | :--- |
| `S_RIASEC` | `0.20` | 6-dim user vector $\vec{r}_u$, occupation vector $\vec{r}_o$ (O\*NET/curated) | Cosine similarity mapped to `[0, 100]` (`cosSim * 100`), clamped `[0, 100]`. |
| `S_AbilityTrait` | `0.20` | Big Five vector (IPIP `Openness, Conscientiousness, Extraversion, Agreeableness, Neuroticism`) + self-reported subject cluster strengths (`Math, Science, Language, Social, Technical`) | `0.60 * traitFit(u, o) + 0.40 * academicFit(u, p)` where `traitFit` uses inverse normalized Euclidean distance against target role profile. |
| `S_ValuesWAM` | `0.15` | O\*NET 6 Work Values rank vector + raw integer `W-A-M` weights (`wealth_w + autonomy_w + meaning_w = 100`) | Normalize fractions `wW = wealth_w / 100`, `wA = autonomy_w / 100`, `wM = meaning_w / 100` (each in `[0, 1]`, sum `= 1.0`), with `workValuesAlignment(u, o)` and `o.wealth`, `o.autonomy`, `o.meaning` each on `[0, 100]`: `0.50 * workValuesAlignment(u, o) + 0.50 * (wW * o.wealth + wA * o.autonomy + wM * o.meaning)`. In `What-If` mode, only `(wealth_w, autonomy_w, meaning_w)` updates without mutating stored session values. |
| `S_Market` | `0.20` | `demand_outlook_score` (WEF 2027 / BLS 2025–35), `col_ri_flag` (Kemnaker 159 critical occupations bonus), `local_median_pay_index` | Base weights: `0.50` outlook + `0.25` COL RI scarcity + `0.25` local pay index. **Missing-data rule:** if `local_median_pay_index` is `null`, renormalize over available signals (`0.667` outlook + `0.333` COL RI), set `market_data_status = "PARTIAL_NO_LOCAL_PAY"`, and never substitute `0`. |
| `S_AIResilience` | `0.15` | Adapted Agentic Task Exposure (`ATE` in `[0, 1]`) + 4 human-shield penalties `P1–P4` (`arXiv:2604.00186v1`) | Compute `resilience = clamp(100 * (1 - effective_exposure), 0, 100)` using multiplicative shield aggregation in Section 3. Display **band**, never absolute safety: `< 0.35` -> `"Risiko Otomasi Rendah–Moderat"`, `0.35–0.50` -> `"Risiko Moderat — Butuh Literasi & Audit AI"`, `> 0.50` -> `"Eksposur Tinggi — Fokus Pengarahan AI & Pembeda Manusia"`. |
| `S_Feasibility` | `0.10` | `snbt_eligible` (from `computeEligibility2027()`), tuition band vs user budget band, `D3/D4/S1` preference, `school_type` (`SMA/MA/SMK/Paket C`) | `0.40` entry-channel accessibility + `0.35` budget fit + `0.25` pathway-type fit (`SMK` gets boost on `D3/D4` applied options). |

> **Why `CAAS` / `CDSE` (`adaptability_json`) are excluded from `S_total` in `v2.0.0`:** Career adaptability (`CAAS`) and decision self-efficacy (`CDSE`) measure **malleable readiness resources**, not static fit with a specific occupation or major. Penalizing or rewarding a career match based on current confidence would bias rankings against undecided students. Instead, `adaptability_json` drives (1) readiness indicators & contextual guidance copy, (2) `Reality-Test` mission scaffolding, and (3) pre/post longitudinal outcome tracking (*Career Decision Clarity Delta*, PRD §1.5).

## 3. Four Human-Shield AI Penalties (`P1–P4`)

Derived from the `COV` workflow-coverage rubric (`arXiv:2604.00186v1`). Active shields stack **multiplicatively** (independent workflow barriers reducing remaining automatable coverage; an empty shield set multiplies by `1.0`):

$$\text{effective\_exposure} = \text{clamp}\!\left(\text{ATE} \times \prod_{i \in \{P1, P2, P3, P4\},\; \text{shield}_i = \text{true}} (1 - p_i),\; 0,\; 1\right)$$

- **Floor behavior:** Even with all 4 shields active, the factor is `0.75 * 0.70 * 0.60 * 0.80 = 0.252`, so `effective_exposure = 0.252 * ATE` (non-zero whenever `ATE > 0`, reinforcing why Petarah never claims `"100% aman AI"`).
- **Worked example:** If `ATE = 0.60` with `P2` (`true`) and `P4` (`true`), `effective_exposure = 0.60 * (1 - 0.30) * (1 - 0.20) = 0.336`, giving `S_AIResilience = 100 * (1 - 0.336) = 66.40` (band: `"Risiko Otomasi Rendah–Moderat"`).

| Code | Human Shield | `p_i` Reduction | Multiplier `(1 - p_i)` | Example Triggers |
| :--- | :--- | :---: | :---: | :--- |
| `P1` | Interpersonal Context | `0.25` (`-25%`) | `0.75` | Negotiation, counseling, mediation, real-time client/patient care |
| `P2` | Regulatory / Fiduciary Accountability | `0.30` (`-30%`) | `0.70` | Signing off audits, medical diagnosis, sworn legal liability, certification |
| `P3` | Physical Presence | `0.40` (`-40%`) | `0.60` | On-site fieldwork, sensorimotor dexterity, hardware/machinery handling |
| `P4` | Exception & Crisis Handling | `0.20` (`-20%`) | `0.80` | Ambiguous emergencies, novel high-stakes overrides outside SOP |

## 4. Portfolio Selection & Anti-Popularity Quota

Every completed recommendation set returns **exactly 5 distinct pathways** (`pathway_id` = `occupation_id + study_program_id` pair):

1. **Slots 1–2 (`PRIMARY_FIT`):** Top 2 highest `S_total` pathways (distinct occupations).
2. **Slots 3–4 (`ADJACENT_PIVOT`):** Highest `S_total` pathways sharing `>= 40%` ESCO/O\*NET core skill overlap with Slot 1 or Slot 2, yet mapped to a different study program family.
3. **Slot 5 (`LONG_TAIL`):** Highest `S_total >= 60` pathway where `is_top10_popular_national = false` and occupation differs from Slots 1–4. If no candidate meets `>= 60`, pick the highest-scoring non-top-10 candidate and persist `portfolio_note = "BEST_AVAILABLE_EXPLORATION"` on `recommendation_items` (otherwise `null`).
4. **SMK / Gap-Year Vocational Rule:** If `school_type = SMK` or `pathway_status = GAP_YEAR` and none of Slots 1–5 has `degree_level` in `{D3, D4}`, swap Slot 4 (or lowest adjacent slot) for the highest-scoring `D3/D4` vocational counterpart matching the user's top occupations (`S_total >= 55`).

## 5. Data Quality Anomaly Flags

Run before scoring on every Likert section:
- `LOW_VARIANCE`: Standard deviation across items in a section `=== 0` (straight-lining).
- `TOO_FAST`: Mean duration per item `< 800 ms`.
- If either flag is present and confirmed by user override, persist on `assessment_sessions.quality_flags` and render `"Keyakinan Profil: Rendah — Disarankan Ulangi Saat Fokus"` on results and exported PDFs.

## 6. SNPMB Gap-Year Eligibility Rules (`admission_rules_year = 2027`)

Store rules and export `computeEligibility2027()` in versioned config (`src/features/admissions/rules/2027.ts`). The pure scoring engine (`src/lib/scoring/`) consumes the precomputed `{ snbtEligible, allowedChannels }` result so admissions policy cycles remain decoupled from `Weighted MCDA` math:

- `min_grad_year = rulesYear - 2` (`2025` for `2027` cycle; `2026` also eligible; `<= 2024` ineligible).
- `passed_snbp_previously === true` -> `snbt_eligible = false` (`REASON_PRIOR_SNBP_PASS`).
- `school_type === "PAKET_C"` AND age on `YYYY-07-01` `> 25` -> `snbt_eligible = false` (`REASON_PAKET_C_AGE_LIMIT`).
- Allowed channels when eligible: `["UTBK_SNBT", "MANDIRI_PTN", "PTS", "VOCATIONAL_D3_D4"]`.
- Allowed channels when ineligible: `["MANDIRI_PTN_POLICY_DEPENDENT", "PTS", "VOCATIONAL_D3_D4", "CERTIFICATION"]`.
