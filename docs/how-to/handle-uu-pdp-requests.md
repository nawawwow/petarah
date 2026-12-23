---
title: How to Handle UU PDP Requests & Security Incidents
description: Operational runbook for UU No. 27 Tahun 2022 Pasal 10 objections, Pasal 16 export/erasure requests, and Pasal 46 72-hour breach notifications.
sidebar_position: 3
---

# How to Handle `UU PDP` Requests & Security Incidents

Use this runbook for every operational privacy ticket or suspected security incident.

## 1. Automated-Profiling Objection (`Pasal 10`)

1. Locate the ticket in `data_right_requests` (`type = AUTOMATED_PROFILING_OBJECTION`).
2. Confirm whether the user requested hiding automated scores; verify `is_hidden` flag applied immediately.
3. Send the plain-Indonesian explanation linking the exact `scoring_version`, `dataset_version`, 6 component weights, and known limitations (non-clinical decision-support).
4. Record any crosswalk feedback for curator review, close the ticket (`COMPLETED`), and log `completed_at`.

## 2. Data Export (`Pasal 16`) & Account Erasure (`Pasal 16(2)(g)`)

- **Export:** Self-service endpoint `GET /api/v1/privacy/export` (requires fresh OTP) returns structured JSON within `<= 10 seconds`.
- **Erasure (`<= 7 business days` SLA):**
  1. Confirm OTP-verified `POST /api/v1/privacy/delete` set `users.status = DELETING` and invalidated active sessions immediately.
  2. Delete rows containing PII (`consent_logs` anonymized or retained minimally per legal counsel; delete `users.email_encrypted`, `dob_encrypted`, `assessment_sessions` JSON payloads, `reality_test_logs.reflection_encrypted`, and cached PDFs).
  3. Detach `orders` from `user_id` if tax law requires keeping invoice ledger entries (remove all user identifiers).
  4. Mark `data_right_requests.status = COMPLETED` with completion timestamp.

## 3. Personal Data Breach Notification (`Pasal 46` — `<= 72 Hours`)

If unauthorized access, loss, or exposure of Personal Data is detected:

1. **Hour 0–2 (Contain):** Rotate compromised keys (`SESSION_SECRET`, `PII_ENCRYPTION_KEY`, DB credentials), isolate affected services, preserve forensic logs (do not overwrite).
2. **Hour 2–24 (Assess):** Identify exact tables/fields exposed, timestamp window, and affected `user_id` count.
3. **Hour 24–72 (Notify — Mandatory):** Issue written notification to **(a) every affected data subject** and **(b) the Indonesian PDP Authority** containing:
   - What Personal Data was disclosed,
   - When and how the disclosure occurred,
   - Mitigation and recovery steps taken by Petarah.
4. **Post-Incident:** Complete root-cause postmortem and update automated tests/monitoring before resuming normal operations.
