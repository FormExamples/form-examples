# Mid-Parental Target Height Calculator (Tanner Formula) — Living Domain Specification

## 1. Purpose

Public-domain paediatric growth calculator implementing Tanner's Mid-Parental Target Height formula ((Mother + Father ± 13 cm) / 2) used on UK-WHO and CDC growth charts.

## 2. Data Model

Stored in PostgreSQL schema `mid_parental_target_height_calculator` with relational tables `patient`, `clinician`, `mid_parental_ht`, `mid_parental_ht_grade`, `mid_parental_ht_grade_rule`, and `mid_parental_ht_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `Target Height = (Mother_cm + Father_cm + (+13 boy / −13 girl)) / 2` with a 95% prediction band of `± 8.5 cm`.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `extreme-familial-stature`, `incomplete-assessment`, `other`.

## 5. References

- Tanner JM, Goldstein H, Whitehouse RH. Standards for children's height at ages 2–9 years allowing for height of parents. Arch Dis Child. 1970;45(244):755–762.
- RCPCH UK-WHO Growth Charts (2–18 years) Adult Height Predictor guidance.
