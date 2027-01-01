# Maintenance IV Fluids Calculator (Holliday-Segar 4-2-1 Rule) — Living Domain Specification

## 1. Purpose

Public-domain implementation of the Holliday-Segar 4-2-1 formula (Holliday & Segar, Pediatrics 1957; NICE Guideline NG29 isotonic maintenance fluid safety standard).

## 2. Data Model

Stored in PostgreSQL schema `maintenance_iv_fluids_holliday_segar_calculator` with relational tables `patient`, `clinician`, `holliday_segar_iv`, `holliday_segar_iv_grade`, `holliday_segar_iv_grade_rule`, and `holliday_segar_iv_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `4 mL/kg/hr` (first 10 kg) + `2 mL/kg/hr` (next 10 kg) + `1 mL/kg/hr` (each kg > 20 kg), capped at 100 mL/hr (2,400 mL/day) with optional 2/3 restriction for SIADH/CNS/respiratory illness.

The 100 mL/h ceiling applies to the full maintenance rate, before the two-thirds restriction.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `fluid-restriction-applied`, `adult-ceiling-cap`, `incomplete-assessment`, `other`.

## 5. References

- Holliday MA, Segar WE. The maintenance need for water in parenteral fluid therapy. Pediatrics. 1957;19(5):823–832.
- NICE Guideline NG29: Intravenous fluid therapy in children and young people in hospital (2015 / updated 2020).
