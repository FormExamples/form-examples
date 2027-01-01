# UKELD — UK Model for End-Stage Liver Disease Calculator — Living Domain Specification

## 1. Purpose

Public-domain hepatology calculator implementing the official NHSBT UKELD Equation (Barber et al., Transplantation 2011) — UK counterpart to US MELD/MELD-Na.

## 2. Data Model

Stored in PostgreSQL schema `ukeld_liver_transplant_score_calculator` with relational tables `patient`, `clinician`, `ukeld_liver_score`, `ukeld_liver_score_grade`, `ukeld_liver_score_grade_rule`, and `ukeld_liver_score_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `UKELD = 5.395×ln(INR) + 1.485×ln(Cr_µmol) + 3.13×ln(Bili_µmol) − 81.565×ln(Na) + 435` (Barber et al. 2011): **Below listing (<49)**, **Meets NHSBT listing threshold (49–59)**, **High mortality / urgent (>=60)**.

Thresholds are compared with the unrounded value. The score is shown as a whole number that never crosses a threshold (for example 48.6 is shown as 48, below listing).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `transplant-listing-threshold`, `incomplete-assessment`, `other`.

## 5. References

- Barber K et al. Elective liver transplant list mortality: development of a United Kingdom end-stage liver disease score. Transplantation. 2011;92(4):469–476.
- NHS Blood and Transplant (NHSBT) Policy POL195: Liver Transplantation: Selection Criteria and Recipient Registration.
