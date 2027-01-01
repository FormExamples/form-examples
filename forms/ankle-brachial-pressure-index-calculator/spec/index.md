# Ankle-Brachial Pressure Index (ABPI / ABI) Calculator — Living Domain Specification

## 1. Purpose

Public-domain vascular calculator aligned with NICE CG147 and AHA/ACC Lower Extremity PAD Guidelines — flagging both critical limb ischaemia (<0.50) and non-compressible calcified vessels (>1.30).

## 2. Data Model

Stored in PostgreSQL schema `ankle_brachial_pressure_index_calculator` with relational tables `patient`, `clinician`, `abpi_doppler`, `abpi_doppler_grade`, `abpi_doppler_grade_rule`, and `abpi_doppler_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `ABPI = Highest Ankle SBP / max(Left Brachial, Right Brachial)`: **Normal (0.90–1.30)**, **Mild–moderate PAD (0.50–0.89)**, **Severe PAD / CLI (<0.50)**, **Non-compressible calcified (>1.30 — order TBI)**.

Thresholds are compared on the unrounded ratio; the displayed ratio never crosses one.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `critical-limb-ischaemia`, `medial-arterial-calcification`, `incomplete-assessment`, `other`.

## 5. References

- NICE Clinical Guideline CG147: Peripheral arterial disease: diagnosis and management.
- Gornik HL et al. 2024 ACC/AHA Guideline for the Management of Lower Extremity Peripheral Artery Disease. Circulation. 2024.
