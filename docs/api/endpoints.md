---
title: REST API Reference
description: HTTP endpoint contracts, authentication, realistic JSON payloads, and RFC 9457 Problem Details errors for Petarah Phase 1 MVP.
sidebar_position: 1
---

# REST API Reference (`/api/v1`)

Machine-readable specification: [openapi.yaml](openapi.yaml).  
All endpoints enforce HTTPS in production, JSON content types, Zod input validation, and **RFC 9457 Problem Details** for errors.

## 1. Standard Error Format (RFC 9457)

```json
{
  "type": "https://petarah.id/errors/age-gate-restricted",
  "title": "Age Requirement Not Met",
  "status": 403,
  "detail": "Petarah Phase 1 is restricted to users aged 18 and above. No personal or assessment data has been stored.",
  "code": "AGE_GATE_UNDER_18"
}
```

## 2. Endpoint Summary

| Method | Path | Auth | Purpose |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/v1/auth/age-check` | Public | Evaluate birthdate (`>= 18`) without storing `< 18` DOB |
| `POST` | `/api/v1/waitlist` | Public | Opt-in email only for `< 18` Phase 2 notifications |
| `POST` | `/api/v1/auth/register` | Public | Create adult `ACTIVE` account + log `UU PDP Pasal 20` consent + send OTP |
| `POST` | `/api/v1/auth/login` | Public | Request 6-digit login OTP for existing `ACTIVE` adult account (generic `200` to prevent email enumeration) |
| `POST` | `/api/v1/auth/otp/verify` | Public | Verify 6-digit OTP and issue signed `HttpOnly` session cookie |
| `POST` | `/api/v1/auth/logout` | User | Revoke current session and clear `petarah_session` cookie |
| `PUT` | `/api/v1/admissions/profile` | User | Save gap-year profile & compute `SNPMB 2027` eligibility |
| `POST` | `/api/v1/assessments/sessions` | User | Start or resume 5-layer assessment (`disclaimer_accepted` required) |
| `PATCH` | `/api/v1/assessments/sessions/{sessionId}/layers/{layer}` | User | Auto-save section payload + run straight-lining / speed check |
| `POST` | `/api/v1/recommendations/compute` | User | Run deterministic Weighted MCDA engine (`scoring_version = "2.0.0"`) |
| `GET` | `/api/v1/recommendations/{sessionId}` | User | Fetch 5-path portfolio (respects `FREE` vs `PAID` lock and `is_hidden`) |
| `PATCH` | `/api/v1/recommendations/{sessionId}/items/{itemId}` | User | Toggle `is_saved` bookmark on an unlocked pathway card |
| `POST` | `/api/v1/recommendations/{sessionId}/simulate` | User (`PAID`) | Non-destructive `What-If` `W-A-M` preview (`<= 500 ms`) |
| `POST` | `/api/v1/orders` | User | Create one-time QRIS/VA checkout order |
| `POST` | `/api/v1/payments/webhook/{provider}` | HMAC | Idempotent payment gateway callback unlocking session |
| `PATCH` | `/api/v1/reality-tests/{logId}` | User (`PAID`) | Update `TODO / IN_PROGRESS / DONE` + encrypted reflection note |
| `GET` | `/api/v1/reports/{sessionId}/pdf` | User (`PAID`) | Stream PDF summary (`<= 4` A4 pages, `<= 2 MB`) |
| `POST` | `/api/v1/privacy/objections` | User | Submit `UU PDP Pasal 10` automated-profiling objection ticket |
| `GET` | `/api/v1/privacy/export` | User (OTP) | Download structured JSON of all user personal data (`Pasal 16`) |
| `POST` | `/api/v1/privacy/delete` | User (OTP) | Lock account and queue hard erasure within 7 business days |

## 3. Key Request / Response Examples

### `PUT /api/v1/admissions/profile`

Request:

```json
{
  "pathway_status": "GAP_YEAR",
  "school_type": "SMA",
  "graduation_year": 2026,
  "passed_snbp_previously": false,
  "budget_band": "MID",
  "region_code": "ID-JB"
}
```

Response (`200 OK`):

```json
{
  "rules_year": 2027,
  "snbt_eligible": true,
  "eligibility_reason_code": "ELIGIBLE_WITHIN_3_YEAR_WINDOW",
  "allowed_channels": ["UTBK_SNBT", "MANDIRI_PTN", "PTS", "VOCATIONAL_D3_D4"],
  "reminders": [
    "Buat akun SNPMB baru di portal.snpmb.id (akun tahun lalu tidak dapat dipakai ulang).",
    "Siapkan ijazah fisik SMA/SMK/MA/sederajat."
  ]
}
```

### `POST /api/v1/recommendations/compute`

Request:

```json
{
  "assessment_session_id": "9f1c2e7a-3b40-4b28-8e14-2c11f7b0a123",
  "scoring_version": "2.0.0"
}
```

Response (`200 OK` — abbreviated):

```json
{
  "set_id": "c7b8120e-15a4-4f92-9214-8a0f44d1f900",
  "scoring_version": "2.0.0",
  "dataset_version": "2026.12.1",
  "confidence_level": "HIGH",
  "quality_flags": [],
  "items": [
    {
      "rank": 1,
      "slot_type": "PRIMARY_FIT",
      "is_unlocked": true,
      "total_score": 82.45,
      "occupation": {
        "title_id": "Spesialis Keamanan Informasi",
        "ai_exposure_band": "RISK_LOW_MODERATE",
        "shields": { "P1": false, "P2": true, "P3": false, "P4": true }
      },
      "study_program": {
        "name_id": "Keamanan Siber / Teknik Informatika",
        "degree_level": "S1",
        "is_top10_popular_national": false
      },
      "market_data_status": "PARTIAL_NO_LOCAL_PAY",
      "sources": ["WEF Future of Jobs 2027 (Dec 2026)", "O*NET CC BY 4.0", "COL RI"]
    }
  ]
}
```

### `PATCH /api/v1/recommendations/{sessionId}/items/{itemId}`

Request:

```json
{
  "is_saved": true
}
```

Response (`200 OK`):

```json
{
  "item_id": "2c8d94b1-71aa-4f5a-b3de-0d9c8e144920",
  "is_saved": true
}
```

### `PATCH /api/v1/reality-tests/{logId}`

Request:

```json
{
  "status": "IN_PROGRESS",
  "reflection_note": "Sudah menghubungi 2 alumni D4 Keamanan Siber untuk wawancara minggu ini."
}
```

Response (`200 OK`):

```json
{
  "log_id": "5f11a98c-0a2e-45dc-95ab-f01e1c9d3381",
  "status": "IN_PROGRESS",
  "updated_at": "2026-12-23T10:15:00+07:00"
}
```

### `POST /api/v1/payments/webhook/{provider}`

- Requires valid HMAC signature header (e.g. `X-Petarah-Signature` / provider-native header).
- Returns `200 OK` on both first settlement and duplicate `provider_ref` replays (idempotent).
- Returns `401 Unauthorized` on invalid signature.
