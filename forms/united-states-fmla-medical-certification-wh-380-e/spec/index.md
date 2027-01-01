# United States FMLA Medical Certification (Form WH-380-E) — Living Domain Specification

## 1. Purpose

Structured US Family and Medical Leave Act (FMLA) Certification of Health Care Provider for Employee's Serious Health Condition (DOL Form WH-380-E) — the US counterpart to the UK Statement of Fitness for Work (Med 3).

## 2. Data Model

Stored in PostgreSQL schema `united_states_fmla_medical_certification_wh_380_e` with relational tables `patient`, `clinician`, `us_fmla_wh380e`, `us_fmla_wh380e_grade`, `us_fmla_wh380e_grade_rule`, and `us_fmla_wh380e_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Evaluates the five statutory serious-health-condition categories (29 CFR 825.114–115), inability to perform essential job functions, leave schedule (continuous/intermittent/reduced), provider signature, and GINA non-disclosure compliance.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

Bands, first match: provider has not signed → `incomplete-unsigned`; complete, a qualifying category, and leave schedule `none` → `not-qualifying-condition` (no leave is certified, so the certification supports none) with a `medium` `other` flag; complete, a qualifying category and unable to perform essential functions → `certified-serious-condition`; complete → `not-qualifying-condition`.

## 4. Safety Flags

Allowed flag categories: `unsigned-certification`, `gina-compliance-warning`, `incomplete-assessment`, `other`.

## 5. References

- U.S. Department of Labor, Wage and Hour Division: Form WH-380-E (Certification of Health Care Provider for Employee's Serious Health Condition under the FMLA).
- 29 CFR Part 825 (The Family and Medical Leave Act of 1993) & 29 CFR 1635.8 (GINA safe-harbor notice).
