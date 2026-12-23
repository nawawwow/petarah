---
version: "alpha"
name: "Petarah"
description: "Calm Indonesian editorial monograph meets cartographic field manual for Petarah Phase 1 MVP — WCAG 2.1 AA/AAA Teal-Slate palette, 5-path deterministic career decision UI, and transparent evidence hierarchy."
colors:
  primary: "#0F766E"
  primary-hover: "#115E59"
  primary-soft: "#CCFBF1"
  on-primary: "#FFFFFF"
  canvas: "#F8FAFC"
  surface: "#FFFFFF"
  border-subtle: "#E2E8F0"
  border-strong: "#64748B"
  ink: "#0F172A"
  ink-muted: "#475569"
  accent-warm: "#B45309"
  accent-warm-soft: "#FEF3C7"
  success: "#15803D"
  success-soft: "#DCFCE7"
  info: "#0369A1"
  info-soft: "#E0F2FE"
  danger: "#B91C1C"
  danger-soft: "#FEF2F2"
  canvas-dark: "#0F172A"
  surface-dark: "#1E293B"
  border-dark-subtle: "#334155"
  ink-dark: "#E2E8F0"
  ink-surface-dark: "#F8FAFC"
  ink-muted-dark: "#94A3B8"
  primary-dark: "#2DD4BF"
  primary-hover-dark: "#5EEAD4"
  primary-soft-dark: "#134E4A"
  accent-warm-dark: "#FBBF24"
  success-dark: "#4ADE80"
  info-dark: "#38BDF8"
  danger-dark: "#F87171"
typography:
  display:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "2.441rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  h1:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "1.953rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  h2:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "1.5625rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  body-md:
    fontFamily: "Inter"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  body-sm:
    fontFamily: "Inter"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  label-sm:
    fontFamily: "Inter"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.02em"
  mono-score:
    fontFamily: "JetBrains Mono"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
    fontFeature: "tnum"
  marketing-serif:
    fontFamily: "Instrument Serif"
    fontSize: "3.052rem"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.01em"
rounded:
  none: "0px"
  sm: "6px"
  md: "10px"
  lg: "14px"
  xl: "20px"
  full: "9999px"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "5": "1.25rem"
  "6": "1.5rem"
  "8": "2rem"
  "10": "2.5rem"
  "12": "3rem"
  "16": "4rem"
  page-max: "75rem"
  container-pad-mobile: "1rem"
  container-pad-desktop: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.25rem"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.25rem"
    height: "44px"
  button-primary-dark:
    backgroundColor: "{colors.primary-dark}"
    textColor: "{colors.canvas-dark}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.25rem"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.25rem"
    height: "44px"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.25rem"
    height: "44px"
  card-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: "1.5rem"
  card-muted:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: "1.25rem"
  card-dark:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.ink-surface-dark}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: "1.5rem"
  input-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1rem"
    height: "44px"
  badge-primary-fit:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-hover}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "0.25rem 0.625rem"
  badge-adjacent-pivot:
    backgroundColor: "{colors.info-soft}"
    textColor: "{colors.info}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "0.25rem 0.625rem"
  badge-long-tail:
    backgroundColor: "{colors.accent-warm-soft}"
    textColor: "{colors.accent-warm}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "0.25rem 0.625rem"
  badge-success:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.success}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "0.25rem 0.625rem"
  badge-danger:
    backgroundColor: "{colors.danger-soft}"
    textColor: "{colors.danger}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "0.25rem 0.625rem"
---

# Design System: Petarah

> **Master Tagline:** *"Peta arah menuju masa depan."*  
> **Phase 1 Campaign Headline:** *"Peta jurusan berbasis bukti, bukan tebakan."*  
> **Token Artifacts:** [`petarah_tokens_dtcg_all_v1.json`](public/brand/tokens/petarah_tokens_dtcg_all_v1.json) · [`petarah_tokens_css_all_v1.css`](public/brand/tokens/petarah_tokens_css_all_v1.css) · [`petarah_tokens_tailwind_all_v1.js`](public/brand/tokens/petarah_tokens_tailwind_all_v1.js)

## Overview

Petarah reads like **an Indonesian editorial monograph crossed with a pocket cartographic field manual** — calm paper-like openness, sharp ink hierarchy, tabular coordinates, and zero shouting. Every screen supports **gap-year graduates and young adults (ages 18–20)** making high-stakes university and vocational decisions under family pressure and AI uncertainty.

- **Visual Density:** Balanced editorial reading (`5/10`) — generous whitespace on onboarding and assessment steps, crisp bullet-bar density on the 5-path results ledger.
- **Structural Variance:** Offset asymmetric landing layout (`6/10`) with left-aligned headlines and right-hand cartographic contour motif; restrained, predictable single-column clarity during assessment and `UU PDP` consent flows so fatigued readers never lose place.
- **Motion Posture:** Static-restrained with purposeful transitions (`3/10`, `150–240ms`, easing `cubic-bezier(0.22, 1, 0.36, 1)`) strictly on `transform` and `opacity`; honors `prefers-reduced-motion`.
- **Archetype & Voice:** **The Sage (70%)** paired with **The Guide / Explorer (30%)** — evidence-grounded, plain Grade-10 Bahasa Indonesia, respectful of `SMK`, `SMA`, `MA`, `MAK`, and `Paket C` learners alike.
- **Brand Symbol & DAM Taxonomy:** A flat 5-segment circular compass bezel tilted around a north-east directional needle (`40°`) represents *five measurement layers guiding five balanced pathways*. All master assets follow `public/brand/{logos,icons,tokens,social}/petarah_[element]_[variant]_[theme]_[size].[ext]` (light, dark, and monochrome horizontal/stacked lockups, `24`/`32`/`180`/`512` marks, and a `1200×630` OpenGraph card).

## Colors

Petarah rejects the Indonesian EdTech *Sea-of-Blue*, purple/violet tutoring gradients, and anxiety-inducing red job-board urgency. It anchors on a **60–30–10 Teal–Slate architecture** where every interactive pair meets or exceeds WCAG 2.1 AA (`>= 4.5:1` for normal text, `>= 3.0:1` for UI boundaries under SC 1.4.11).

- **60% Background Canvas:** Cool Paper Mist `{colors.canvas}` (`#F8FAFC`) in light mode keeps `{colors.ink}` (`#0F172A`) at **17.06:1 [AAA]**; Midnight Chart Slate `{colors.canvas-dark}` (`#0F172A`) in dark mode holds `{colors.ink-dark}` (`#E2E8F0`) at **14.48:1 [AAA]**.
- **30% Structural Surfaces & Dividers:** Pure Sheet `{colors.surface}` (`#FFFFFF`) lifts cards and drawers above the canvas (`17.85:1 [AAA]` with `{colors.ink}`), while Night Folio `{colors.surface-dark}` (`#1E293B`) hosts dark cards paired with `{colors.ink-surface-dark}` (`#F8FAFC`, **13.98:1 [AAA]**). Hairline Rule `{colors.border-subtle}` (`#E2E8F0`, **1.23:1**) and Dark Hairline `{colors.border-dark-subtle}` (`#334155`, **1.72:1**) are strictly decorative dividers. **Surveyor Slate `{colors.border-strong}` (`#64748B`) is mandatory** on every text input, radio, checkbox, slider track, and focus outline (**4.76:1 [AA]** on `#FFFFFF`, **4.55:1 [AA]** on `#F8FAFC`, **3.75:1 [AA-UI]** on `#0F172A`).
- **Muted Annotations:** Reading Slate `{colors.ink-muted}` (`#475569`) renders citations, dataset timestamps, and helper text at **7.58:1 [AAA]** on `#FFFFFF` (**7.24:1 [AAA]** on `#F8FAFC`); dark mode uses `{colors.ink-muted-dark}` (`#94A3B8`, **6.96:1 [AA]** on `#0F172A`, **5.71:1 [AA]** on `#1E293B`). Never use `#94A3B8` as placeholder text on white (**2.56:1 fail**).
- **10% Brand Anchor:** Deep Cartographer Teal `{colors.primary}` (`#0F766E`) anchors primary CTAs, active tabs, and `PRIMARY_FIT` indicators with `{colors.on-primary}` (`#FFFFFF`, **5.47:1 [AA]**; **5.23:1 [AA]** against `{colors.canvas}`). Hover and focus deepen to Pine Trench `{colors.primary-hover}` (`#115E59`, **7.58:1 [AAA]** with white). Soft highlights tint with Lagoon Wash `{colors.primary-soft}` (`#CCFBF1`, paired with `#115E59` at **6.73:1 [AA]**). Dark mode pivots to Luminous Teal `{colors.primary-dark}` (`#2DD4BF`, **9.59:1 [AAA]** on `#0F172A`, paired with dark ink `#0F172A`, never white), hovering to `{colors.primary-hover-dark}` (`#5EEAD4`, **12.07:1 [AAA]**) and tinting chips with `{colors.primary-soft-dark}` (`#134E4A`, **5.09:1 [AA]** with `#2DD4BF`).
- **Semantic Role & Pathway Differentiation:**
  - **Long-Tail Exploration (`LONG_TAIL`):** Ochre Compass `{colors.accent-warm}` (`#B45309`, **5.02:1 [AA]** with white) on Parchment Amber `{colors.accent-warm-soft}` (`#FEF3C7`, **4.51:1 [AA]**); dark accent `{colors.accent-warm-dark}` (`#FBBF24`, **10.69:1 [AAA]**).
  - **Adjacent Pivot (`ADJACENT_PIVOT`) & Rule Callouts:** Maritime Blue `{colors.info}` (`#0369A1`, **5.93:1 [AA]** with white) on Mist Sky `{colors.info-soft}` (`#E0F2FE`, **5.17:1 [AA]**); dark accent `{colors.info-dark}` (`#38BDF8`, **8.33:1 [AAA]**).
  - **Eligibility & Completed Missions (`DONE`):** Herbarium Green `{colors.success}` (`#15803D`, **5.02:1 [AA]** with white) on Sage Tint `{colors.success-soft}` (`#DCFCE7`, **4.57:1 [AA]**); dark accent `{colors.success-dark}` (`#4ADE80`, **10.25:1 [AAA]**).
  - **Age-Gate Block, SNBT Ineligible & Erasure:** Crimson Stamp `{colors.danger}` (`#B91C1C`, **6.47:1 [AA]** with white) on Rose Chalk `{colors.danger-soft}` (`#FEF2F2`, **5.91:1 [AA]**); dark accent `{colors.danger-dark}` (`#F87171`, **6.45:1 [AA]**).

> **Hard Color Ban:** Never render normal-size white text on `teal-600` (`#0D9488`, **3.74:1 fail**), never use pure black (`#000000`), and never apply purple/neon glow gradients.

## Typography

Typography obeys a **Major Third (`1.25`) modular scale** rooted at `16px` (`1rem`) — keeping mobile inputs at `>= 16px` to prevent iOS Safari auto-zoom while preserving legible line lengths (`60–65ch` maximum) for long affixed Bahasa Indonesia words (*pertanggungjawaban*, *ketidakpastian*, *penyelarasan*).

- **Display & Headings (`Plus Jakarta Sans`, 600–700):** Created in Indonesia by Tokotype under **SIL OFL 1.1**, giving geometric warmth distinct from tutoring-app `Poppins`. Track tight (`-0.015em` to `-0.025em`); lowercase `petarah` wordmark locks at `-0.03em`.
- **Body & Interface (`Inter`, 400–600):** Intentionally retained per `docs/reference/brand-identity.md` for narrow `360px` Android resilience and crisp Indonesian diacritic/affix legibility at `line-height: 1.55–1.6`.
- **Numeric Scores & Audit Codes (`JetBrains Mono`, 400–500, `tabular-nums`):** Mandatory for `Weighted MCDA` totals, component breakdowns, `scoring_version`, `O*NET`/`KBJI` codes, `SNPMB` rules years, and `UU PDP` ticket IDs so decimals stack identically.
- **Marketing Accent Only (`Instrument Serif`, 400 Regular/Italic):** Restricted to `>= 32px` hero pull-quotes or exported PDF cover pages (Latin subset only). Never place serif fonts inside dashboards, tables, forms, or assessment items.

## Layout

Design **mobile-first from a `360px` throttled-4G Android viewport** up to a centered `75rem` (`1200px`) desktop editorial container using CSS Grid (`grid-template-columns`), never Flexbox percentage math or `calc()` width hacks.

- **Spacing Rhythm:** Strict `4px` (`0.25rem`) baseline grid (`spacing.1` through `spacing.16`). Card padding stays generous (`1.5rem` desktop, `1.25rem` mobile); vertical marketing sections scale fluidly via `clamp(3rem, 7vw, 5.5rem)`.
- **Responsive Collapse:** Multi-column comparisons (`S1 vs D4/D3`, landing splits, results detail drawers) collapse to a single clean column below `768px` with zero horizontal overflow.
- **Viewport Height Safety:** Full-height hero or gate screens use `min-h-[100dvh]`, never `h-screen` (prevents mobile Safari toolbar jumps).
- **Touch Accessibility:** Every button, Likert scale option, radio card, checkbox row, and `W-A-M` slider thumb maintains a minimum `44px × 44px` hit area.
- **PDF Print Grid (`<= 4` A4 pages):** White ground, crisp `1px` `{colors.border-subtle}` ledger rules, `{colors.primary}` section markers, tabular comparison rows, `UU 23/2022` disclaimer footer, and **O\*NET / ESCO CC BY 4.0** attribution block.

## Elevation & Depth

Hierarchy communicates through **tonal paper layering and hairline structural borders**, not heavy floating shadows or neon glows.

- **Level 0 — Ground (`canvas`):** `#F8FAFC` (light) / `#0F172A` (dark), zero shadow.
- **Level 1 — Sheet (`surface`):** `#FFFFFF` framed by `1px solid {colors.border-subtle}` plus whisper-diffused shadow tinted to Slate (`0 1px 2px rgba(15,23,42,0.05), 0 4px 12px rgba(15,23,42,0.04)`). Dark mode swaps shadow depth for a crisp `1px solid {colors.border-dark-subtle}` ring.
- **Level 2 — Interactive Popover / Drawer:** Elevated citation tooltips, soft-warning modals, and pathway detail drawers use `0 4px 16px rgba(15,23,42,0.08), 0 1px 3px rgba(15,23,42,0.06)` (light) or `0 8px 24px rgba(2,6,23,0.45)` (dark).
- **High-Density Ledger Rule:** Inside 6-component score breakdowns and `Reality-Test` checklists, replace nested card boxes with `1px` horizontal border-top dividers and whitespace.

## Shapes

Corner geometry echoes the calm, rounded-precision compass tile (`rx="7"` on `32×32`, `rx="12"` on `48×48`) — friendly without looking toy-like or bulbous.

- **Sharp (`rounded.none` = `0px`):** Data table rows, horizontal bullet-bar dividers, full-bleed hairline accent strips.
- **Tight (`rounded.sm` = `6px`):** Inline `P1–P4` human-shield micro-tiles, keyboard shortcut hints, mono code chips.
- **Standard (`rounded.md` = `10px`):** Primary/secondary buttons, form inputs, Likert option tiles, alert callouts.
- **Container (`rounded.lg` = `14px`):** Pathway portfolio cards, assessment step panels, paywall summary card.
- **Sheet (`rounded.xl` = `20px`):** Modals, slide-over drawers, and soft-warning overlays.
- **Pill (`rounded.full` = `9999px`):** Pathway slot badges (`PRIMARY_FIT`, `ADJACENT_PIVOT`, `LONG_TAIL`), `SNBT` status chips, and `Mode Simulasi` indicators.

## Components

Every interactive control keeps clear `2px` focus rings (`{colors.primary-hover}` in light mode, `{colors.primary-hover-dark}` in dark mode, `2px` offset) and concise verb + noun Bahasa Indonesia labels.

- **Buttons:** Flat fills with tactile `-1px` vertical shift or `scale(0.99)` feedback on `:active`, `44px` minimum height, zero outer glow. Primary actions (`Cek Kelayakan SNPMB 2027`, `Unduh PDF Ringkasan`) use `button-primary` (`button-primary-hover` on hover, `button-primary-dark` in dark mode). Secondary outlines (`button-secondary`) apply a `1px solid {colors.border-strong}` frame. Permanent `UU PDP` erasure (`Hapus Akun & Seluruh Data Permanen`) uses `button-danger`.
- **Pathway Portfolio Cards (`5-Path Ledger`):** Built on `card-surface` (`card-dark` in dark mode) with top slot badge (`badge-primary-fit`, `badge-adjacent-pivot`, or `badge-long-tail`), `mono-score` total rounded to 2 decimals, 6-component **horizontal bullet bars** (never spider/radar charts on `360px`), 4-tile `P1–P4` human-shield indicators, risk band text, 2–3 strengths + 1–2 gaps, and cited data source timestamps. Locked `FREE` cards overlay a calm blurred preview with an explicit one-time unlock card (`Sekali bayar Rp49.000 — tanpa langganan`).
- **Inputs, Checkboxes, Radios & `W-A-M` Sliders:** Label positioned strictly above (`body-sm`, weight `600`), helper note optional, inline error text directly below (`danger`). Borders **must** use `{colors.border-strong}` (`#64748B`), never `{colors.border-subtle}`. `What-If` sliders display a persistent `Mode Simulasi` badge and real-time sum counter enforcing `wealth_w + autonomy_w + meaning_w = 100`.
- **Alerts & Badges:** Status pills pair tinted soft fills with `>= 4.5:1` dark text (`badge-success` for eligible `SNBT` / `DONE`, `badge-danger` for `< 18` gate / ineligible `SNBT`). `card-muted` hosts the mandatory `UU 23/2022` non-clinical disclaimer and `O*NET / ESCO CC BY 4.0` citations.
- **Loading & Empty States:** Dimension-matched skeleton bars shimmer subtly inside card frames (no generic circular spinners). Empty states (`Reality-Test` before saving pathways) show clear instructions pointing directly to the next action.
- **Logo Lockups & Clear Space:** Use `petarah_logo_horizontal_light_full.svg` (or `dark`/`mono`) at minimum width `120px` / height `28px`, stacked lockups at minimum height `60px`, and bare `24`/`32` compass marks for favicons and mobile headers. Enforce `X`-rule clear space on all sides (zero drop shadow, zero glow, no sacred or graduation imagery).

## Do's and Don'ts

### Do

- **Do** enforce `{colors.border-strong}` (`#64748B`) on every interactive input, radio, checkbox, and slider track to satisfy WCAG 2.1 SC 1.4.11 (`>= 3.0:1`).
- **Do** render all scores, version tags, dates, and `O*NET`/`KBJI` codes with `JetBrains Mono` and `tabular-nums` so numbers align vertically.
- **Do** replace cramped radar charts with horizontal stacked or bullet bars paired with plain-language `P1–P4` human-shield chips and source citations.
- **Do** pair `Petarah` with *"Peta arah berbasis bukti"* in launch lockups and social bios so first-time readers immediately parse *Peta + Arah*.
- **Do** represent `SMA`, `MA`, `SMK`, `MAK`, and `Paket C` learners equally with candid workshop, study-desk, and family-table visuals rather than campus-prestige stereotypes.
- **Do** include non-clinical disclaimers (`UU 23/2022`), `O*NET` / `ESCO` CC BY 4.0 attribution, and immediate alternative pathways (`Mandiri PTN`, `PTS`, `D3/D4`) whenever `SNBT` eligibility fails.

### Don't

- **Don't** use `teal-600` (`#0D9488`) for small white-text buttons/links (`3.74:1` fail), `#94A3B8` as placeholder text on white (`2.56:1` fail), or pure black (`#000000`).
- **Don't** introduce purple/indigo SaaS gradients, neon outer glows, drop shadows on brand logos, or `3`-column equal generic card rows.
- **Don't** add graduation caps, lightbulbs, rockets, neon brains, AI sparkle stars, or sacred/religious motifs anywhere in the mark or illustration language (respecting regional *Petara* terminology).
- **Don't** display emojis in UI chrome, countdown FOMO timers on the paywall, fake statistics (`"87% mahasiswa salah jurusan"`), or absolute claims (`"100% aman AI"`, `"pasti cocok"`, `"dijamin lolos SNBT"`).
- **Don't** put `Instrument Serif` inside dashboards, tables, forms, or assessment items, or override `Plus Jakarta Sans` + `Inter` with generic serif stacks (`Times New Roman`, `Georgia`).
- **Don't** ship overlapping absolute-positioned text over imagery, `h-screen` wrappers on mobile, circular loading spinners, or hardcoded hex colors outside the token files.
