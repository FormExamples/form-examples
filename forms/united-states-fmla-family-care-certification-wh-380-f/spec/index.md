# US FMLA Medical Certification — Family Member (Form WH-380-F) — Living Domain Specification

## 1. Purpose

Public-domain US federal statutory healthcare form modeled on DOL Form WH-380-F (29 CFR Part 825) — direct statutory sibling to WH-380-E (employee's own serious health condition).

## 2. Data Model

Stored in PostgreSQL schema `united_states_fmla_family_care_certification_wh_380_f` with relational tables `patient`, `clinician`, `us_fmla_wh380f`, `us_fmla_wh380f_grade`, `us_fmla_wh380f_grade_rule`, and `us_fmla_wh380f_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Verifies qualifying family relationship, 29 CFR 825.113 serious health condition, employee care need, and leave schedule (0–6): **Certified (6)**, **Clarification needed** (all criteria met but no leave needed), **Does not meet criteria** (family relationship, serious health condition or care need answered "no").

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

Bands, first match, complete assessments only: relationship, serious health condition or care need answered "no" → `does-not-meet-fmla-criteria` (each is a statutory condition, 29 U.S.C. 2612(a)(1)(C) and 29 CFR 825.112(a)(3), so no total can make up for it); all criteria and a leave schedule (score 6) → `certified-family-fmla-leave`; otherwise (no leave needed) → `clarification-or-partial-criteria`.

## 4. Safety Flags

Allowed flag categories: `gina-privacy-reminder`, `incomplete-assessment`, `other`.

## 5. References

- U.S. Department of Labor, Wage and Hour Division: Form WH-380-F — Certification of Health Care Provider for Family Member's Serious Health Condition (OMB 1235-0003).
- 29 CFR Part 825 — The Family and Medical Leave Act of 1993.
