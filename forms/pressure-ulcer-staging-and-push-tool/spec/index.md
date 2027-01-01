# Pressure Ulcer Staging (NPIAP/EPUAP) & PUSH 3.0 Tool — Living Domain Specification

## 1. Purpose

Public-domain implementation of the NPIAP/EPUAP Pressure Injury Staging system and Pressure Ulcer Scale for Healing (PUSH Tool 3.0, Stotts et al., J Gerontol 2001) — companion to Waterlow Pressure Ulcer Risk Assessment.

## 2. Data Model

Stored in PostgreSQL schema `pressure_ulcer_staging_and_push_tool` with relational tables `patient`, `clinician`, `pressure_ulcer_push`, `pressure_ulcer_push_grade`, `pressure_ulcer_push_grade_rule`, and `pressure_ulcer_push_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums PUSH 3.0 Length×Width (0–10), Exudate (0–3), and Tissue Type (0–4) for total 0–17: **Mild/healing (0–4)**, **Moderate (5–10)**, **Severe/complex (11–17)**, plus mandatory incident/safeguarding escalation for Category 3, Category 4, Unstageable, or DTPI.

All PUSH 3.0 length × width sub-scores (0 to 10) can be recorded.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `reportable-pressure-injury`, `incomplete-assessment`, `other`.

## 5. References

- European Pressure Ulcer Advisory Panel (EPUAP), National Pressure Injury Advisory Panel (NPIAP). Prevention and Treatment of Pressure Ulcers/Injuries: Clinical Practice Guideline (2019).
- Stotts NA et al. An instrument to measure healing in pressure ulcers: development and validation of the pressure ulcer scale for healing (PUSH). J Gerontol A Biol Sci Med Sci. 2001;56(12):M795–M799.
