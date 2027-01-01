# Newborn Postnatal Weight-Loss Percentage Calculator — Living Domain Specification

## 1. Purpose

Public-domain neonatal midwifery and paediatric safety calculator implementing NICE Guideline NG75 (Faltering growth — early days of life) postnatal weight-loss escalation thresholds.

## 2. Data Model

Stored in PostgreSQL schema `neonate_weight_loss_percentage_calculator` with relational tables `patient`, `clinician`, `neonate_wt_loss`, `neonate_wt_loss_grade`, `neonate_wt_loss_grade_rule`, and `neonate_wt_loss_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `Weight Loss (%) = ((Birth_g − Current_g) / Birth_g) × 100`: **Expected (<7.0%)**, **Feeding review (7.0–9.9%)**, **Significant — urgent assessment (10.0–11.9%)**, **Critical (>=12.0%)**.

A baby older than 21 days who is still below birth weight is not "expected": the band is withheld and flagged (NICE NG75). Birth weight outside 400–6500 g or current weight outside 400–8000 g is treated as missing.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `hypernatraemic-dehydration-risk`, `incomplete-assessment`, `other`.

## 5. References

- NICE Guideline NG75: Faltering growth: recognition and management of faltering growth in children (2017; threshold >10% loss in early days of life).
- Paul IM et al. Weight Change Nomograms for the First Month After Birth. Pediatrics. 2016;138(6):e20162625.
