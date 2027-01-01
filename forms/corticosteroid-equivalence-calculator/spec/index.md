# Systemic Corticosteroid Dose Equivalence & Adrenal Safety Calculator — Living Domain Specification

## 1. Purpose

Public-domain pharmacology calculator implementing BNF / Society for Endocrinology glucocorticoid anti-inflammatory equivalence ratios and NHS National Patient Safety Alert (NatPSA/2020/005) adrenal-crisis guardrails.

## 2. Data Model

Stored in PostgreSQL schema `corticosteroid_equivalence_calculator` with relational tables `patient`, `clinician`, `steroid_equiv_calc`, `steroid_equiv_calc_grade`, `steroid_equiv_calc_grade_rule`, and `steroid_equiv_calc_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Converts daily dose to **prednisolone-equivalent mg/day** (`20 mg hydrocortisone = 5 mg prednisolone = 4 mg methylprednisolone = 0.75 mg dexamethasone`): **Physiologic/low (<10 mg, <4w)**, **Short-course moderate (10–39 mg, <4w)**, **Supraphysiologic / adrenal suppression risk (>=40 mg or >=5 mg for >=4 weeks)**.

The high-priority steroid card flag is raised for >=5 mg/day for >=4 weeks, or >=40 mg/day for longer than 1 week (prednisolone equivalent; NHS Steroid Emergency Card criteria).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `adrenal-suppression-steroid-card`, `incomplete-assessment`, `other`.

## 5. References

- British National Formulary (BNF): Glucocorticoid therapy — Equivalent anti-inflammatory doses.
- NHS England National Patient Safety Alert NatPSA/2020/005/NHSPS: Steroid Emergency Card to support early recognition and treatment of adrenal crisis in adults.
