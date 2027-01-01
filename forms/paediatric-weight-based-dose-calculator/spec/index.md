# Paediatric Weight-Based Dose & Liquid Volume Calculator — Living Domain Specification

## 1. Purpose

Public-domain paediatric prescribing safety calculator implementing mg/kg/day divided dosing, liquid mL conversion, and BNFc / AAP adult-ceiling cap guardrails.

## 2. Data Model

Stored in PostgreSQL schema `paediatric_weight_based_dose_calculator` with relational tables `patient`, `clinician`, `paed_weight_dose`, `paed_weight_dose_grade`, `paed_weight_dose_grade_rule`, and `paed_weight_dose_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `Single Dose (mg) = min((Weight × mg/kg/day) / Doses_per_day, Adult_Max_Single_Dose)` and `Volume (mL) = (Single_Dose / Strength_mg_per_5mL) × 5`.

The volume is computed from the unrounded dose, and both are shown to three significant figures. A volume below 0.1 mL cannot be measured accurately: no band is given, and a high-priority flag (`F-PED-VOL-001`) is raised.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `adult-max-dose-cap-applied`, `incomplete-assessment`, `other`.

## 5. References

- British National Formulary for Children (BNFc): Guidance on prescribing in children & weight-based dosing.
- American Academy of Pediatrics (AAP) Policy Statement: Metric Units and the Preferred Dosing of Orally Administered Liquid Medications. Pediatrics. 2015.
