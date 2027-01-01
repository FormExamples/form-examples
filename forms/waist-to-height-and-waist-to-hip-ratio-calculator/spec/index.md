# Waist-to-Height Ratio (NICE NG246) & Waist-to-Hip Ratio Calculator — Living Domain Specification

## 1. Purpose

Public-domain anthropometric screening calculator implementing NICE Guideline NG246 (2025 / CG189) Waist-to-Height Ratio and WHO Waist-to-Hip Ratio.

## 2. Data Model

Stored in PostgreSQL schema `waist_to_height_and_waist_to_hip_ratio_calculator` with relational tables `patient`, `clinician`, `whtr_whr_calc`, `whtr_whr_calc_grade`, `whtr_whr_calc_grade_rule`, and `whtr_whr_calc_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes **Waist-to-Height Ratio (WHtR)**: **Healthy (<0.50)**, **Increased central adiposity (0.50–0.59)**, **High central adiposity (>=0.60)**, plus WHO **Waist-to-Hip Ratio** flag (>=0.90 men / >=0.85 women). Ratios are compared with these cut-offs before rounding; where rounding to two decimals would reach a cut-off, the displayed value is truncated instead.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `who-abdominal-obesity`, `incomplete-assessment`, `other`.

## 5. References

- NICE Guideline NG246: Overweight and obesity management (2025; Waist-to-height ratio thresholds).
- World Health Organization. Waist circumference and waist-hip ratio: report of a WHO expert consultation (2008).
