# NHS National VTE Risk Assessment (NICE NG89) — Living Domain Specification

## 1. Purpose

Open-government NHS England / NICE NG89 National VTE Risk Assessment implementation — distinct from Caprini and Padua by explicitly balancing thrombosis predictors against bleeding contraindications.

## 2. Data Model

Stored in PostgreSQL schema `nhs_vte_risk_assessment` with relational tables `patient`, `clinician`, `nhs_vte_assess`, `nhs_vte_assess_grade`, `nhs_vte_assess_grade_rule`, and `nhs_vte_assess_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Balances mobility/surgical/patient VTE risk factors against active/procedural bleeding risks: **Low VTE risk** (early mobilization), **Pharmacological prophylaxis indicated** (VTE risk + no bleeding risk), **Mechanical prophylaxis only** (VTE risk + bleeding contraindication).

As in the Department of Health VTE risk assessment tool, a medical patient not expected to have significantly reduced mobility needs no further assessment: with no significantly reduced mobility and no qualifying surgery or trauma, in the `acute-admission` care setting (or none recorded), the result is **Low VTE risk** even if patient-related factors are present (flagged medium, because a surgical patient must still be assessed). This does not apply in the `orthopaedics` or `maternity` care settings.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `pharmacological-contraindication`, `vte-prophylaxis-prescribe`, `incomplete-assessment`, `other`.

## 5. References

- NICE Guideline NG89: Venous thromboembolism in over 16s: reducing the risk of hospital-acquired deep vein thrombosis or pulmonary embolism (2018 / updated 2019).
- NHS England National VTE Risk Assessment Tool (Department of Health & Social Care).
