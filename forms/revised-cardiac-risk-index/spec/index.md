# Revised Cardiac Risk Index (Lee RCRI) — Living Domain Specification

## 1. Purpose

Public-domain implementation of the Lee Revised Cardiac Risk Index (Lee et al., Circulation 1999; CCS 2017 & ESC 2022 perioperative guidelines) — companion to Pre-Operative Assessment and Perioperative Optimization.

## 2. Data Model

Stored in PostgreSQL schema `revised_cardiac_risk_index` with relational tables `patient`, `clinician`, `lee_rcri_score`, `lee_rcri_score_grade`, `lee_rcri_score_grade_rule`, and `lee_rcri_score_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 6 equally weighted binary predictors (0–6): **Class I / Low (0)**, **Class II / Moderate (1)**, **Class III / Elevated (2)**, **Class IV / High (>=3)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `troponin-surveillance`, `incomplete-assessment`, `other`.

## 5. References

- Lee TH et al. Derivation and prospective validation of a simple index for prediction of cardiac risk of major noncardiac surgery. Circulation. 1999;100(10):1043–1049.
- Duceppe E et al. Canadian Cardiovascular Society Guidelines on Perioperative Cardiac Risk Assessment and Management for Patients Who Undergo Noncardiac Surgery. Can J Cardiol. 2017;33(1):17–32.
