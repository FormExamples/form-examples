# Warfarin Time in Therapeutic Range (TTR %) & INR Safety Calculator — Living Domain Specification

## 1. Purpose

Public-domain anticoagulation clinic quality calculator aligned with NICE Guideline NG196 (TTR <65%) and British Society for Haematology (BSH) over-anticoagulation guidance.

## 2. Data Model

Stored in PostgreSQL schema `warfarin_time_in_therapeutic_range_calculator` with relational tables `patient`, `clinician`, `warfarin_ttr_calc`, `warfarin_ttr_calc_grade`, `warfarin_ttr_calc_grade_rule`, and `warfarin_ttr_calc_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `TTR (%) = (Tests in Range / Total Tests) × 100`: **Adequate control (>=65%, INR <5.0)**, **Poor control (<65% — DOAC review)**, **Critical supratherapeutic INR (>=5.0)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `supratherapeutic-inr-reversal`, `poor-ttr-doac-review`, `incomplete-assessment`, `other`.

## 5. References

- NICE Guideline NG196: Atrial fibrillation: diagnosis and management (2021; TTR <65% reassessment criteria).
- Keeling D et al. Guidelines on oral anticoagulation with warfarin — fourth edition (BSH). Br J Haematol. 2011;154(3):311–324.
