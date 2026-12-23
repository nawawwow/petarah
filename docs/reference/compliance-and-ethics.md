---
title: Compliance, Privacy & Ethics Reference
description: Binding legal, data-licensing, psychometric, and AI-ethics obligations governing Petarah in Indonesia.
sidebar_position: 3
---

# Compliance, Privacy & Ethics Reference

> **Disclaimer:** This document summarizes statutory obligations to guide engineering and product design. Have Indonesian legal counsel review final Terms, Privacy Policy, and `DPIA` before public launch.

## 1. `UU No. 27 Tahun 2022` (UU PDP — Personal Data Protection)

| Article | Statutory Obligation | Petarah Phase 1 Engineering Control |
| :--- | :--- | :--- |
| **Pasal 4(2)(e) & Pasal 25** | Children's data (`< 18` per `UU 35/2014 Pasal 1(1)`) is Specific Personal Data requiring parental/guardian consent. | **Hard Age-Gate `>= 18`**; zero `users` rows, zero birthdates, and zero assessment answers persisted for `< 18` visitors. |
| **Pasal 16** | Data minimization, purpose limitation, accuracy, security, retention, and deletion upon request. | `AES-256-GCM` encryption on PII; 180-day cleanup of stale drafts; hard erasure `<= 7 business days`. |
| **Pasal 20(2)(a)** | Explicit, lawful consent for specified purposes. | Checkbox logged immutably in `consent_logs` with `consent_version`, `accepted_at`, and `ip_hash`. |
| **Pasal 10** | Right to object to automated-only decisions/profiling with significant impact. | `/settings/privacy` triggers `AUTOMATED_PROFILING_OBJECTION` ticket, open formula explanation, optional hiding of auto scores, and human feedback review. |
| **Pasal 34** | Mandatory Data Protection Impact Assessment (`DPIA`) for high-risk processing (systematic scoring/profiling). | **DPIA required before public beta**, even for `18+` adults, because Petarah conducts systematic evaluation/scoring. |
| **Pasal 46** | Written breach notification within **`3 x 24 hours` (72h)** to affected subjects and the PDP authority. | Incident runbook in [handle-uu-pdp-requests.md](../how-to/handle-uu-pdp-requests.md). |
| **Pasal 57 & 67** | Administrative fines up to **2% of annual revenue** and criminal penalties up to **5 years / IDR 5B** for unlawful collection/disclosure. | Mandatory pre-release security & privacy audit. |

## 2. `UU No. 23 Tahun 2022` (Education & Psychology Services)

- Clinical/diagnostic psychological services require licensed `Psikolog` credentials (`STR` and `SILP`).
- Petarah positions strictly as a **non-clinical career exploration & educational decision-support tool** — **never** diagnosing mental health conditions, issuing official IQ scores, or replacing a licensed psychologist.
- A mandatory acknowledgment gate appears before Part 1 of every assessment (`AC-03.1`), and exported PDFs repeat the non-clinical disclaimer.

## 3. Data Licensing & Anti-Scraping Boundaries

- **O\*NET (`USDOL/ETA`):** **CC BY 4.0** — commercial use permitted with mandatory attribution; if calling live O\*NET Web Services API, register app URLs and avoid altering raw API responses.
- **ESCO (`European Commission`):** **CC BY 4.0** — commercial use permitted with mandatory attribution. Any bundled local API server software remains subject to its own OSS license (EUPL 1.2 / Apache 2.0).
- **PDDikti / Kemdiktisaintek:** Use open datasets from `data.kemdiktisaintek.go.id` or official API access requests via Pusdatin. **Never** scrape endpoints behind `reCAPTCHA` or rate limits (`UU ITE` / availability risks).
- **Psychometric Instruments:** Verify commercial licensing before shipping academic scales (`CAAS`, `CDSE`). Default to public-domain items (`O*NET Interest Profiler`, `IPIP Big Five`) and original validated Indonesian items tested during pilot (`Cronbach alpha >= 0.70`).

## 4. Algorithmic Ethics & Product Integrity

- **Zero `pay-to-rank`:** Universities and tutoring vendors cannot buy higher pathway ranks.
- **No Pseudoscience:** Exclude MBTI, zodiac, blood-type, and VAK learning-style major claims.
- **No Absolute AI Claims:** Never label an occupation `"100% aman AI"` or `"pasti cocok"`.
- **Intersectional Fairness Gate:** Run pre-release synthetic parity tests across `gender x region x school_type` (`<= 10 pp` max disparity).
- **No External Model Training:** Never transmit user personal or assessment data to train third-party AI models.
