# Morphine Milligram Equivalents (MME/day) Calculator — Living Domain Specification

## 1. Purpose

Public-domain opioid stewardship calculator implementing CDC 2022 Clinical Practice Guideline MME conversion factors (for risk stratification only — never for direct opioid rotation without incomplete cross-tolerance reduction).

## 2. Data Model

Stored in PostgreSQL schema `morphine_milligram_equivalents_calculator` with relational tables `patient`, `clinician`, `morphine_mme_calc`, `morphine_mme_calc_grade`, `morphine_mme_calc_grade_rule`, and `morphine_mme_calc_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Converts 24-hour opioid dose to oral MME/day: **Lower burden (<50 MME/day)**, **Elevated risk (50–89 MME/day — naloxone review)**, **High overdose risk (>=90 MME/day)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `naloxone-and-overdose-review`, `sedative-co-prescription-alert`, `incomplete-assessment`, `other`.

## 5. References

- Dowell D et al. CDC Clinical Practice Guideline for Prescribing Opioids for Pain — United States, 2022. MMWR Recomm Rep. 2022;71(3):1–95.
- Faculty of Pain Medicine (UK) Opioids Aware: Dose equivalents and changing opioids.
