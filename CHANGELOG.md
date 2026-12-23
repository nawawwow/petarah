# Changelog

All notable changes to **Petarah** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Pre-bootstrap product, architecture, and compliance documentation (`AGENTS.md`, `CLAUDE.md`, `README.md`, `.env.example`, and Diataxis portal under `docs/`).
- Phase 1 MVP PRD (`v2.0`, ages 18–20 gap-year wedge) and deferred Phase 2 high-school B2B2C blueprint.
- System overview (`C4` diagrams) and ADRs (`0001` gap-year wedge, `0002` deterministic Weighted MCDA over LLM ranking, `0003` Next.js/PostgreSQL/Drizzle stack).
- Deterministic scoring engine specification (`v2.0.0`), PostgreSQL/Drizzle data schema reference, `UU PDP 27/2022` & `UU 23/2022` compliance reference, operational how-to guides, and local setup tutorial.
- REST API reference and OpenAPI 3.1.0 specification covering 20 `/api/v1` endpoints, including login/logout, portfolio fetch, bookmark toggle (`is_saved`), Reality-Test updates, and RFC 9457 Problem Details errors.
- Brand identity specification (`docs/reference/brand-identity.md`) locking **Petarah** (*"Peta arah menuju masa depan."*), root `DESIGN.md` (`@google/design.md` `alpha`, audited 100/100), WCAG 2.1 AA/AAA design tokens (W3C DTCG, CSS/Tailwind v4, Tailwind v3 preset) under `public/brand/tokens/`, and 12 vector SVG assets (logos, icons, and 1200x630 OpenGraph card) under `public/brand/`.
- Repository `.gitignore` protecting environment secrets, build outputs, dependencies, and test artifacts while tracking `.env.example`.
- GNU Affero General Public License v3.0 (`LICENSE`).

### Changed

- Updated `README.md` source code licensing from proprietary placeholder to **GNU AGPLv3 (`AGPL-3.0-only`)**, keeping `O*NET`/`ESCO` data under `CC BY 4.0`.

- Standardized API route prefix references to `/api/v1/*` across `AGENTS.md`, PRD, and system architecture docs.
- Aligned `data-schema.md` ER diagram and tables with inline `assessment_sessions` JSON columns, `recommendation_sets.is_hidden` (`UU PDP Pasal 10`), and `recommendation_items.portfolio_note` (`LONG_TAIL` fallback).
- Clarified multiplicative `P1–P4` human-shield aggregation, normalized `W-A-M` units, and `CAAS`/`CDSE` (`adaptability_json`) exclusion from `v2.0.0` `S_total` weights in `scoring-engine.md`.
- Added `tsx` to dev-dependency install commands for `db:seed` and standardized `computeEligibility2027` module location at `src/features/admissions/rules/2027.ts`.

<!-- Compare links will be added here once the remote repository URL is configured and the first SemVer tag (v0.1.0) is published. -->
