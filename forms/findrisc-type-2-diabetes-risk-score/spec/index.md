# FINDRISC Type 2 Diabetes Risk Score — Living Domain Specification

## 1. Purpose

Published Finnish Diabetes Risk Score (FINDRISC; Lindström & Tuomilehto, Diabetes Care 2003) endorsed by IDF and NICE PH38 for non-invasive type 2 diabetes risk stratification.

## 2. Data Model

Stored in PostgreSQL schema `findrisc_type_2_diabetes_risk_score` with relational tables `patient`, `clinician`, `findrisc_diabetes_risk`, `findrisc_diabetes_risk_grade`, `findrisc_diabetes_risk_grade_rule`, and `findrisc_diabetes_risk_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums eight weighted items (total 0–26): **Low (<7, complete only; ~1%)**, **Slightly elevated (7–11; ~4%)**, **Moderate (12–14; ~17%)**, **High (15–20; ~33%)**, **Very high (>20; ~50%)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `hba1c-testing-indicated`, `prior-hyperglycaemia`, `incomplete-assessment`, `other`.

## 5. References

- Lindström J, Tuomilehto J. The Diabetes Risk Score: a practical tool to predict type 2 diabetes risk. Diabetes Care. 2003;26(3):725–731.
- NICE Public Health Guideline PH38: Type 2 diabetes: prevention in people at high risk.
