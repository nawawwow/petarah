---
title: Petarah Brand Identity & Design Tokens
description: Strategic positioning, verbal identity, tone rules, accessible WCAG 2.1 AA/AAA light and dark palette tokens, responsive logo specs, and DJKI trademark checklist for Petarah.
sidebar_position: 4
---

# Petarah Brand Identity & Design Tokens

> **Decision Log (2026-12-23):** Brand name locked to **Petarah** (`Peta + Arah` — *"direction map"*). Previous candidate `Selara` (along with `Selarah` and `Lajura`) was ruled out after manual collision checks confirmed existing use; `Korela` was ruled out due to `"kolera"` typo/association risk in Indonesian and occupied global domains (`.ai`, `.io`, `.app`, `.com`).

## 1. Strategic Positioning

- **Brand Name:** **Petarah** (portmanteau of *Peta* + *Arah*; 3-syllable coined mark, clean across Indonesian EdTech, AI, and web screening).
- **Master Tagline:** *"Peta arah menuju masa depan."*
- **Phase 1 Campaign Headline (Hero):** *"Peta jurusan berbasis bukti, bukan tebakan."*
- **Visual Chunking (First-Impression Clarity):** In launch lockups and social bios, pair `Petarah` with the descriptor *"Peta arah kuliah & vokasi berbasis bukti"* so first-time readers immediately parse **Peta + Arah** (rather than `Petara` or `Pitarah`).
- **Onliness Statement:** *"Petarah is the **only** career and major decision platform that combines **5 validated measurement layers, deterministic scoring (`Weighted MCDA`), `SNPMB 2027` eligibility filtering, and human-shield AI resilience (`P1–P4`)** for **Indonesian gap-year adults and prospective students (18–20)** who **want realistic, bias-free pathways** in an era of **rapid AI disruption, high youth unemployment, and black-box chatbot predictions**."*
- **Archetype Duo:** **The Sage (70%)** — evidence-driven, transparent, calm — balanced by **The Guide / Explorer (30%)** — warm, encouraging, non-judgmental.
- **Shadow Guardrails:** Never sound like *The Magician* (instant AI miracles), *The Ruler* (authoritarian/lecturing like pressure-driven parents), or *The Jester* (snarky memes during `SNBT` ineligibility, career anxiety, or `UU PDP` warnings).

## 2. Verbal Identity & Voice Rules

- **Voice (Fixed):** *Jernih* (Clear, Grade-10 Bahasa Indonesia), *Berbasis Bukti* (Source-grounded), *Empatik* (Warm, anti-*toxic positivity*), *Jujur tentang Batasan* (Honest about uncertainty).
- **Tone Modulation:**
  - *Hero / Landing:* Calm clarity, anti-hype concrete differentiation.
  - *Age-Gate & `UU 23/2022` Disclaimer:* Neutral, respectful, explicit privacy promise.
  - *Assessment / Soft Warnings:* Sportive, non-blaming (*"Jawaban terlihat seragam — mau tinjau sebentar atau lanjut dengan catatan keyakinan rendah?"*).
  - *Paywall (`IDR 49k–79k`):* Transparent one-time price; **zero** fake countdown timers or hidden subscriptions.
  - *Ineligibility / Error / `UU PDP`:* Direct, factual, paired with immediate alternative channels (`Mandiri PTN`, `PTS`, `D3/D4`).
- **Words We Champion:** *Peta, arah, jalur, selaras, uji realitas, bukti, terbuka, terukur, alternatif, vokasi, perisai manusia, jeda strategis.*
- **Words We Ban:** *Pasti sukses, pasti cocok, 100% aman AI, dijamin lolos SNBT, takdir, ramalan, revolusioner, disruptif, next-gen, seamless, all-in-one, bertenaga AI (as gimmick), MBTI, zodiak, gaya belajar VAK*, and the excluded grey-literature myth ***"87% mahasiswa Indonesia salah jurusan"*** (cite `BPS Sakernas August 2025` & `WEF Future of Jobs 2027` instead).
- **Actionable Microcopy:** Use verb + concrete noun (`Cek Kelayakan SNPMB 2027`, `Unduh PDF Ringkasan`, `Buka 5 Jalur — Rp49.000`, `Hapus Akun & Seluruh Data Permanen`). Never use vague `OK` / `Submit` for critical flows.

## 3. Accessible Design Tokens (WCAG 2.1 AA/AAA)

Avoid generic purple/indigo SaaS gradients and the Indonesian EdTech *Sea-of-Blue*. Petarah uses a **calm editorial teal-slate palette** (`60-30-10` rule), mathematically verified for relative-luminance contrast:

| Token | Light Hex | Light Contrast (Verified) | Dark Hex | Dark Contrast vs `#0F172A` | Role |
| :--- | :---: | :--- | :---: | :--- | :--- |
| `--color-canvas` | `#F8FAFC` | `#0F172A` text: **17.06:1 [AAA]** | `#0F172A` | `#E2E8F0` text: **14.48:1 [AAA]** | 60% page background |
| `--color-surface` | `#FFFFFF` | `#0F172A` text: **17.85:1 [AAA]** | `#1E293B` | Use `#F8FAFC` text | 30% cards, drawers, modals |
| `--color-border-subtle` | `#E2E8F0` | **1.23:1** *(decorative only)* | `#334155` | **1.72:1** *(decorative only)* | Non-interactive card/table dividers |
| `--color-border-strong` | `#64748B` | **4.76:1 [AA]** on `#FFFFFF` / **4.55:1 [AA]** on `#F8FAFC` | `#64748B` | **3.75:1 [AA-UI]** | **Mandatory** for inputs, radios, checkboxes, sliders (SC 1.4.11) |
| `--color-ink` | `#0F172A` | **17.06:1 [AAA]** on `#F8FAFC` | `#E2E8F0` | **14.48:1 [AAA]** | Primary headings & body |
| `--color-ink-muted` | `#475569` | **7.58:1 [AAA]** on `#FFFFFF` / **7.24:1 [AAA]** on `#F8FAFC` | `#94A3B8` | **6.96:1 [AA]** | Secondary labels, citations, timestamps |
| `--color-primary` | `#0F766E` | `#FFFFFF` text: **5.47:1 [AA]** / on `#F8FAFC`: **5.23:1 [AA]** | `#2DD4BF` | **9.59:1 [AAA]** | 10% primary CTA, `PRIMARY_FIT`, active states |
| `--color-primary-hover` | `#115E59` | `#FFFFFF` text: **7.58:1 [AAA]** | `#5EEAD4` | **12.07:1 [AAA]** | Hover CTA & focus ring |
| `--color-primary-soft` | `#CCFBF1` | `#115E59` text: **6.73:1 [AA]** (`#0F766E`: **4.86:1**) | `#134E4A` | — | Subtle chip / highlight fills |
| `--color-accent-warm` | `#B45309` | `#FFFFFF` text: **5.02:1 [AA]** / on `#FEF3C7`: **4.51:1 [AA]** | `#FBBF24` | **10.69:1 [AAA]** | `LONG_TAIL` exploration badges |
| `--color-success` | `#15803D` | `#FFFFFF` text: **5.02:1 [AA]** / on `#DCFCE7`: **4.57:1 [AA]** | `#4ADE80` | — | `SNBT` eligible, mission `DONE` |
| `--color-info` | `#0369A1` | `#FFFFFF` text: **5.93:1 [AA]** / on `#E0F2FE`: **5.17:1 [AA]** | `#38BDF8` | **8.33:1 [AAA]** | `ADJACENT_PIVOT` badge, rule callouts |
| `--color-danger` | `#B91C1C` | `#FFFFFF` text: **6.47:1 [AA]** / on `#FEF2F2`: **5.91:1 [AA]** | `#F87171` | **6.45:1 [AA]** | `< 18` gate block, `SNBT` ineligible, account delete |

> **Contrast Guardrails:** Never use `teal-600` (`#0D9488`, **3.74:1** with white) for normal-size button/link text, and never use `#94A3B8` (**2.56:1**) as placeholder text on white — use `#64748B` (**4.76:1 AA**) minimum.

## 4. Typography & Indonesian Readability

- **Display & Headings:** `Plus Jakarta Sans` (600–700, `-0.02em` tracking; designed in Indonesia by Tokotype for `+Jakarta`, licensed under **SIL OFL 1.1**).
- **Body & UI:** `Inter` (400–600; resilient for affixed/long Indonesian words on 360px viewports).
- **Numeric Scores & Codes:** `JetBrains Mono` (400–500, `tabular-nums`) for `MCDA` scores, `scoring_version`, `O*NET`/`KBJI` codes, and `UU PDP` ticket IDs.
- **Optional Marketing Accent:** `Instrument Serif` (Regular/Italic, display-only `>= 32px`, Latin subset) strictly for landing hero pull-quotes or PDF cover if mobile 4G `FCP <= 2.0s` budget remains intact.
- **Scale & Spacing:** Major Third (`1.25`) from `16px` body (`>= 16px` on mobile inputs to prevent iOS auto-zoom), body `line-height: 1.55–1.6`, heading `line-height: 1.15–1.25`.

## 5. Responsive Logo Ecosystem, Art Direction & Asset Taxonomy

- **Mark Concept:** Clean geometric **compass / converging 5-path route mark** representing *5 measurement layers -> 5 resilient pathways*. **Strictly avoid** graduation caps, lightbulbs, rockets, neon brains, AI sparkle stars, and **any sacred/religious motif** (respecting the regional Dayak/Malay word *Petara*).
- **3-Tier Lockup:** Horizontal (`[Mark] petarah`, min width `120px` / height `28px`), Stacked (`[Mark]` above `petarah`, min height `60px`), and Monogram/Symbol alone (`16×16` / `32×32` favicon, `180×180` Apple touch, `512×512` PWA icon). Enforce `X`-rule clear space on all sides (no drop shadows or glow effects).
- **Art Direction & Data Viz:** Authentic candid photography (gap-year desks, SMK workshops/labs, family table discussions) — never shouting stock students. Replace cluttered radar charts with **horizontal stacked/bullet bars**, `tabular-nums`, and 4-tile `P1–P4` shield indicators.
- **DAM Asset Naming Syntax:**  
  `public/brand/{logos,icons,tokens,social}/petarah_[element]_[variant]_[theme]_[size].[ext]`  
  (e.g. `petarah_logo_horizontal_light_full.svg`, `petarah_mark_icon_dark_32.svg`, `petarah_og_default_light_1200x630.png`).

## 6. Pre-Launch Legal & Cultural Clearance Checklist

- **Prior Screening Completed (2026-12-23):** No active Indonesian/global EdTech, AI, or `.id`/`.com`/`.app`/`.ai` product found under `Petarah` (`Petarah Solutions Limited` exists in UK Companies House, separate jurisdiction). Cultural check noted lexical proximity to Dayak/Iban/classical Malay *Petara* (sacred term for God), archaic KBBI *Pitarah* (ancestors), and 1-vowel neighbor *Petaruh* (bettor) — test audio recall in Phase 0 (`n = 20`).
- **Pending Manual Clearance Before Public Launch / Printing:**
  1. Search **PDKI DJKI** (`pdki-indonesia.dgip.go.id`) for **`PETARAH`** *and* phonetic neighbors **`PETARA`** / **`PITARAH`** across **Nice Classes 9 (software/app), 41 (education/assessment/career guidance), and 42 (SaaS/web platform)**.
  2. Official DJKI PNBP filing fees under **PP No. 30 Tahun 2026** (effective 1 August 2026, revoking PP 45/2024): **IDR 500,000/class** (`UMK` with NIB/SK UMK/Perseroan Perorangan) or **IDR 2,800,000/class** (General) -> **IDR 1.5M** (`UMK`) / **IDR 8.4M** (General) for 3 classes.
  3. Confirm & lock domain availability (`petarah.id`, `petarah.co.id`, `petarah.com`) via `pandi.id` RDAP/WHOIS and social handles (`@petarah.id` across IG/TikTok/X/LinkedIn).
