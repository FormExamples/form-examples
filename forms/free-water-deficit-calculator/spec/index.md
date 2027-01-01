# Free Water Deficit Calculator in Hypernatraemia — Living Domain Specification

## 1. Purpose

Public-domain inpatient electrolyte calculator implementing the standard Total Body Water free-water deficit equation (Adrogué & Madias, NEJM 2000).

## 2. Data Model

Stored in PostgreSQL schema `free_water_deficit_calculator` with relational tables `patient`, `clinician`, `free_water_deficit`, `free_water_deficit_grade`, `free_water_deficit_grade_rule`, and `free_water_deficit_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `Free Water Deficit (L) = (Weight × TBW_Factor) × ((Na / 140) − 1)`: **No deficit (Na <=145)**, **Mild–moderate hypernatraemia (146–154)**, **Severe hypernatraemia (>=155)**.

Below 135 mmol/L the calculator does not apply: it gives no deficit and no band, and raises a hyponatraemia flag (category `other`; high priority below 125 mmol/L, otherwise medium), even on an incomplete assessment.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `cerebral-oedema-rate-guard`, `incomplete-assessment`, `other`.

## 5. References

- Adrogué HJ, Madias NE. Hypernatremia. N Engl J Med. 2000;342(20):1493–1499.
- Sterns RH. Disorders of Plasma Sodium — Causes, Consequences, and Correction. N Engl J Med. 2015;372(1):55–65.
