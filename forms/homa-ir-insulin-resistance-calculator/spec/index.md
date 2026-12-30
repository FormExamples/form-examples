# HOMA-IR Insulin Resistance Calculator — Living Domain Specification

## 1. Purpose

Public-domain endocrinology calculator implementing Matthews et al. HOMA-IR (Diabetologia 1985) with non-fasting invalidation guardrail.

## 2. Data Model

Stored in PostgreSQL schema `homa_ir_insulin_resistance_calculator` with relational tables `patient`, `clinician`, `homa_ir_calc`, `homa_ir_calc_grade`, `homa_ir_calc_grade_rule`, and `homa_ir_calc_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `HOMA-IR = (Fasting Glucose_mmol × Fasting Insulin_µU/mL) / 22.5`: **Normal sensitivity (<1.9)**, **Early insulin resistance (1.9–2.89)**, **Significant insulin resistance (>=2.9)**, or **Non-fasting repeat required**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `non-fasting-invalid`, `incomplete-assessment`, `other`.

## 5. References

- Matthews DR et al. Homeostasis model assessment: insulin resistance and beta-cell function from fasting plasma glucose and insulin concentrations in man. Diabetologia. 1985;28(7):412–419.
- Wallace TM, Levy JC, Matthews DR. Use and abuse of HOMA modeling. Diabetes Care. 2004;27(6):1487–1495.
