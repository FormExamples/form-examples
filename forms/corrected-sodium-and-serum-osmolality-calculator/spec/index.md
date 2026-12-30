# Corrected Sodium & Serum Osmolality Calculator — Living Domain Specification

## 1. Purpose

Open inpatient electrolyte calculator implementing Katz (NEJM 1973) hyperglycaemia-corrected sodium and SI calculated serum osmolality / osmolar gap — completing the acid-base & electrolyte trio alongside Anion Gap and Corrected Calcium.

## 2. Data Model

Stored in PostgreSQL schema `corrected_sodium_and_serum_osmolality_calculator` with relational tables `patient`, `clinician`, `corrected_na_osm`, `corrected_na_osm_grade`, `corrected_na_osm_grade_rule`, and `corrected_na_osm_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes **Katz Corrected Na⁺** (`Na + 0.288 × max(0, Glucose_mmol − 5.55)`), **Calculated Osmolality** (`2×Na + Glucose + Urea` in mmol/L), and **Osmolar Gap** (`Measured − Calculated`). Flags osmolar gap >10 mOsm/kg (toxic alcohols), severe dysnatraemia (<125 or >155 mmol/L), and HHS hyperosmolality (>320 mOsm/kg).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `elevated-osmolar-gap`, `severe-dysnatraemia`, `hyperosmolar-state`, `incomplete-assessment`, `other`.

## 5. References

- Katz MA. Hyperglycemia-induced hyponatremia — calculation of expected serum sodium depression. N Engl J Med. 1973;289(16):843–844.
- JBDS-IP. The Management of Hyperosmolar Hyperglycaemic State (HHS) in Adults (2022).
