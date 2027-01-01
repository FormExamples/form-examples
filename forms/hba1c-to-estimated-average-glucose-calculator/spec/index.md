# HbA1c (IFCC ↔ DCCT) & Estimated Average Glucose (eAG) Calculator — Living Domain Specification

## 1. Purpose

Public-domain diabetes conversion calculator implementing the IFCC-DCCT Master Equation and Nathan et al. ADAG eAG equation (Diabetes Care 2008).

## 2. Data Model

Stored in PostgreSQL schema `hba1c_to_estimated_average_glucose_calculator` with relational tables `patient`, `clinician`, `hba1c_eag_calc`, `hba1c_eag_calc_grade`, `hba1c_eag_calc_grade_rule`, and `hba1c_eag_calc_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Converts IFCC `mmol/mol` to `DCCT % = IFCC/10.929 + 2.15` and `eAG (mmol/L) = 1.59 × DCCT% − 2.59`: **Normal (<42 mmol/mol)**, **Prediabetes / NDH (42–47)**, **Diabetes range (48–74)**, **Markedly elevated (>=75)**.

When altered red-cell turnover is "yes", HbA1c cannot classify the patient. Below 48 mmol/mol the band is withheld (never "normal" or "prediabetes"). From 48 mmol/mol the band is kept as a warning, and the recommended action says not to diagnose or titrate from HbA1c and to confirm with glucose-based tests.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `hba1c-unreliable-rbc`, `marked-hyperglycaemia`, `incomplete-assessment`, `other`.

## 5. References

- Nathan DM et al. Translating the A1C assay into estimated average glucose values (ADAG Study). Diabetes Care. 2008;31(8):1473–1478.
- NICE Guideline NG28: Type 2 diabetes in adults: management & WHO HbA1c diagnostic criteria.
