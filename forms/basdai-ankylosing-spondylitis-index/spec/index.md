# BASDAI — Bath Ankylosing Spondylitis Disease Activity Index — Living Domain Specification

## 1. Purpose

Public-domain implementation of the Bath Ankylosing Spondylitis Disease Activity Index (Garrett et al., J Rheumatol 1994).

## 2. Data Model

Stored in PostgreSQL schema `basdai_ankylosing_spondylitis_index` with relational tables `patient`, `clinician`, `basdai_spa_index`, `basdai_spa_index_grade`, `basdai_spa_index_grade_rule`, and `basdai_spa_index_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `BASDAI = (Q1 + Q2 + Q3 + Q4 + (Q5 + Q6)/2) / 5` on a 0–10 scale: **Low activity (<4.0)**, **Active / biologic threshold (4.0–6.9)**, **Severe activity (>=7.0)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `biologic-eligibility-threshold`, `incomplete-assessment`, `other`.

## 5. References

- Garrett S et al. A new approach to defining disease status in ankylosing spondylitis: the Bath Ankylosing Spondylitis Disease Activity Index. J Rheumatol. 1994;21(12):2286–2291.
- NICE TA383: TNF-alpha inhibitors for ankylosing spondylitis and non-radiographic axial spondyloarthritis.
