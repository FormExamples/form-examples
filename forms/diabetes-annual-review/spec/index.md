# Diabetes Annual Review — Living Domain Specification

## 1. Purpose

A UK NHS primary-care Diabetes Annual Review aligned with NICE NG28, NG17, NG19, and the National Diabetes Audit 8 care processes.

## 2. Data Model

Stored in PostgreSQL schema `diabetes_annual_review` with relational tables `patient`, `clinician`, `diabetes_annual_review`, `diabetes_annual_review_grade`, `diabetes_annual_review_grade_rule`, and `diabetes_annual_review_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Scores glycaemic control (HbA1c), severe hypoglycaemia, BP target, albuminuria/renal risk, foot risk status, retinal screening currency, and lipid/cardiorenal therapy review. Bands: `on-target` (0, complete only), `needs-intensification` (1–4), `high-risk-urgent-review` (>=5). An active foot ulcer or severe hypoglycaemia is `high-risk-urgent-review` whatever the total (NICE NG19: foot service within 1 working day).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `active-foot-disease`, `severe-hypoglycaemia`, `diabetic-kidney-disease`, `incomplete-assessment`, `other`.

## 5. References

- NICE Guideline NG28: Type 2 diabetes in adults: management.
- NICE Guideline NG19: Diabetic foot problems: prevention and management.
- NHS England National Diabetes Audit: 8 Care Processes.
