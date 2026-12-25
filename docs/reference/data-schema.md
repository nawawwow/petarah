---
title: Data Schema Reference (PostgreSQL + Drizzle)
description: Conceptual ER diagram, table definitions, field-level PII encryption markers, and indexing rules for Petarah Phase 1 MVP.
sidebar_position: 2
---

# Data Schema Reference (PostgreSQL + Drizzle)

Phase 1 intentionally omits `PARENTAL_CONSENTS`, `SCHOOLS`, and `COUNSELOR` tables. Keep `user_id` and `cohort_segment` (`GAP_YEAR_ADULT` default) ready for additive Phase 2 migrations.

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o| ADMISSION_PROFILES : defines
    USERS ||--o{ CONSENT_LOGS : records
    USERS ||--o{ ASSESSMENT_SESSIONS : completes
    USERS ||--o{ ORDERS : purchases
    USERS ||--o{ REALITY_TEST_LOGS : tracks
    USERS ||--o{ DATA_RIGHT_REQUESTS : submits
    ASSESSMENT_SESSIONS ||--o| RECOMMENDATION_SETS : generates
    RECOMMENDATION_SETS ||--|{ RECOMMENDATION_ITEMS : contains
    OCCUPATIONS ||--o{ RECOMMENDATION_ITEMS : targets
    STUDY_PROGRAMS ||--o{ RECOMMENDATION_ITEMS : maps_program
    OCCUPATIONS }|--|{ STUDY_PROGRAMS : program_occupation_crosswalk
```

## 2. Core Table Specifications

| Table | Key Columns | Security / Notes |
| :--- | :--- | :--- |
| `users` | `id (uuid pk)`, `email_encrypted (bytea)`, `email_hash (char(64) unique)`, `dob_encrypted (bytea)`, `cohort_segment (enum)`, `status (ACTIVE \| DELETING \| DELETED)`, `created_at` | `AES-256-GCM` on `email` & `dob`; **zero rows created for `< 18` visitors**. |
| `waitlist_leads` | `id (uuid pk)`, `email_hash (char(64) unique)`, `email_encrypted (bytea)`, `interest_phase (PHASE2_SMA)`, `consented_at`, `created_at` | Separate table for `< 18` waitlist opt-in (no birthdate, no assessment data). |
| `consent_logs` | `id (uuid pk)`, `user_id (fk)`, `consent_type (UU_PDP_PASAL_20 \| NON_CLINICAL_UU_23_2022)`, `consent_version (text)`, `accepted_at (timestamptz)`, `ip_hash (char(64))` | Append-only immutable audit log. |
| `otp_challenges` | `id (uuid pk)`, `email_hash`, `code_hash`, `purpose (LOGIN \| EXPORT \| DELETE)`, `expires_at`, `consumed_at`, `attempts` | Max 5 attempts; 10-minute expiry. |
| `admission_profiles` | `id (uuid pk)`, `user_id (fk unique)`, `pathway_status (GAP_YEAR \| YEAR1_UNDECIDED)`, `school_type (SMA \| MA \| SMK \| MAK \| PAKET_C)`, `graduation_year (int)`, `passed_snbp_previously (bool)`, `budget_band (enum)`, `region_code (text)`, `rules_year (int)`, `snbt_eligible (bool)`, `eligibility_reason_code (text)` | Recomputed deterministically when rules year updates. |
| `assessment_sessions` | `id (uuid pk)`, `user_id (fk)`, `status (IN_PROGRESS \| COMPLETED)`, `scoring_version (text)`, `quality_flags (text[])`, `disclaimer_accepted_at`, `riasec_json (jsonb)`, `bigfive_json (jsonb)`, `work_values_json (jsonb)`, `wam_json (jsonb)`, `values_wam_json (jsonb legacy fallback)`, `adaptability_json (jsonb)`, `academics_json (jsonb)`, `completed_at`, `updated_at` | All layer payloads are stored inline as `jsonb` columns (no separate `layer_responses` table); `work_values_json` and `wam_json` split Step 3 & Step 4 while keeping `values_wam_json` as read fallback for legacy sessions. |
| `occupations` | `id (uuid pk)`, `code (unique)`, `kbji_code (nullable)`, `onet_soc_code (nullable)`, `esco_uri (nullable)`, `title_id (text)`, `title_en (text)`, `riasec_vec (jsonb)`, `trait_vec (jsonb)`, `values_vec (jsonb)`, `wam_profile (jsonb)`, `ate_exposure (numeric)`, `shield_p1..p4 (bool)`, `col_ri_critical (bool)`, `demand_outlook_score (numeric)`, `local_median_pay_index (numeric nullable)`, `skills_tags (text[])`, `source_ref (text)`, `data_updated_at (date)` | CC BY 4.0 attribution required for `O*NET` / `ESCO` rows. |
| `study_programs` | `id (uuid pk)`, `code (unique)`, `name_id (text)`, `degree_level (S1 \| D4 \| D3 \| CERT)`, `rumpun (enum)`, `is_top10_popular_national (bool)`, `typical_tuition_band (enum)`, `entry_channels (text[])`, `source_ref (text)`, `data_updated_at (date)` | Sourced from `data.kemdiktisaintek.go.id` (no scraping). |
| `program_occupation_crosswalk` | `study_program_id (fk)`, `occupation_id (fk)`, `relevance_weight (numeric 0..1)`, `notes (text)`, `validated_by (text)`, `pk(study_program_id, occupation_id)` | Human-curated golden dataset (`>= 120` programs x `>= 150` occupations). |
| `recommendation_sets` | `id (uuid pk)`, `session_id (fk unique)`, `scoring_version (text)`, `dataset_version (text)`, `wam_override_json (jsonb nullable)`, `is_hidden (bool default false)`, `computed_at` | Preserves versioned reproducibility for `UU PDP Pasal 10`; `is_hidden = true` suppresses automated scores when requested via profiling objection. |
| `recommendation_items` | `id (uuid pk)`, `set_id (fk)`, `rank (1..5)`, `slot_type (PRIMARY_FIT \| ADJACENT_PIVOT \| LONG_TAIL)`, `occupation_id (fk)`, `study_program_id (fk)`, `total_score (numeric)`, `breakdown_json (jsonb)`, `market_data_status (FULL \| PARTIAL_NO_LOCAL_PAY)`, `portfolio_note (text nullable)`, `is_saved (bool default false)`, `is_unlocked (bool)` | `rank 1` always `is_unlocked = true` for free preview; `portfolio_note` stores `"BEST_AVAILABLE_EXPLORATION"` when `LONG_TAIL` falls back below `60`. |
| `orders` | `id (uuid pk)`, `user_id (fk)`, `session_id (fk)`, `provider (MOCK \| MIDTRANS \| XENDIT)`, `provider_ref (text unique)`, `amount_idr (int)`, `status (PENDING \| PAID \| EXPIRED \| FAILED)`, `paid_at`, `created_at` | Idempotent webhook updates guarded by unique `provider_ref` & transaction lock. |
| `reality_test_logs` | `id (uuid pk)`, `user_id (fk)`, `item_id (fk)`, `pillar (EXPLORE \| EXPERIENCE \| THINK)`, `mission_key (text)`, `status (TODO \| IN_PROGRESS \| DONE)`, `reflection_encrypted (bytea nullable)`, `updated_at` | Supports North Star Metric (`>= 1` completed Reality-Test). |
| `data_right_requests` | `id (uuid pk)`, `user_id (fk nullable after erasure)`, `ticket_code (unique)`, `type (AUTOMATED_PROFILING_OBJECTION \| DATA_EXPORT \| ACCOUNT_ERASURE)`, `status (OPEN \| IN_PROGRESS \| COMPLETED)`, `requested_at`, `completed_at` | Required for `UU PDP Pasal 10 & Pasal 16`. |

## 3. Indexing & Retention Rules

- Unique indexes on `users.email_hash`, `orders.provider_ref`, `recommendation_sets.session_id`.
- Composite index on `recommendation_items(set_id, rank)` and `reality_test_logs(user_id, status)`.
- **Retention:** Delete incomplete `IN_PROGRESS` sessions older than **180 days** via scheduled cleanup; erase `DELETING` accounts within **7 business days** while preserving anonymized aggregate counts and legally mandated tax invoice records (`orders` detached from PII).
