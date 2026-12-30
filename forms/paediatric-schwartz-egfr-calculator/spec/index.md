# Paediatric eGFR Calculator (Bedside Schwartz Equation) — Living Domain Specification

## 1. Purpose

Public-domain paediatric nephrology calculator implementing the Bedside Schwartz Equation (Schwartz et al., JASN 2009; KDIGO 2024 CKD Guideline) — paediatric counterpart to adult CKD-EPI eGFR.

## 2. Data Model

Stored in PostgreSQL schema `paediatric_schwartz_egfr_calculator` with relational tables `patient`, `clinician`, `schwartz_paed_egfr`, `schwartz_paed_egfr_grade`, `schwartz_paed_egfr_grade_rule`, and `schwartz_paed_egfr_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `eGFR = 36.5 × Height_cm / SCr_µmol/L` (`= 0.413 × Height_cm / SCr_mg/dL`): **G1 Normal (>=90)**, **G2 Mildly decreased (60–89)**, **G3 Moderate (30–59)**, **G4–G5 Severe (<30)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `paediatric-nephrology-urgent`, `incomplete-assessment`, `other`.

## 5. References

- Schwartz GJ et al. New equations to estimate GFR in children with CKD. J Am Soc Nephrol. 2009;20(3):629–637.
- KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease.
