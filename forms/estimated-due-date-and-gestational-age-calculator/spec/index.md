# Estimated Due Date (Naegele's Rule) & Gestational Age Calculator — Living Domain Specification

## 1. Purpose

Public-domain obstetric dating calculator implementing cycle-adjusted Naegele's Rule aligned with NICE NG201 (Antenatal care) and NICE NG207 (Inducing labour).

## 2. Data Model

Stored in PostgreSQL schema `estimated_due_date_and_gestational_age_calculator` with relational tables `patient`, `clinician`, `edd_gestation_calc`, `edd_gestation_calc_grade`, `edd_gestation_calc_grade_rule`, and `edd_gestation_calc_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes cycle-adjusted `EDD = LMP + 280 + (Cycle − 28) days` and **Gestational Age (weeks+days)**: **First trimester (<14w)**, **Second trimester (14–27w)**, **Third trimester (28–36w)**, **Term (37–40w)**, **Post-term induction review (>=41w)**.

An assessment date before the LMP, or 45 weeks or more after it, gives no gestational age, due date or band (the ceiling is this form's own).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `post-term-pregnancy-alert`, `incomplete-assessment`, `other`.

## 5. References

- NICE Guideline NG201: Antenatal care (2021; ultrasound CRL dating & trimester schedule).
- NICE Guideline NG207: Inducing labour (2021; prolonged pregnancy at 41+0 weeks).
