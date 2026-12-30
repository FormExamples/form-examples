# Corrected Phenytoin Calculator (Winter-Tozer / Sheiner-Tozer) — Living Domain Specification

## 1. Purpose

Public-domain therapeutic drug monitoring calculator implementing the Winter-Tozer / Sheiner-Tozer Equation (Tozer & Winter, 1980) for hypoalbuminaemia and uraemia.

## 2. Data Model

Stored in PostgreSQL schema `corrected_phenytoin_winter_tozer_calculator` with relational tables `patient`, `clinician`, `corrected_phenytoin`, `corrected_phenytoin_grade`, `corrected_phenytoin_grade_rule`, and `corrected_phenytoin_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `Corrected Phenytoin = Measured / (coeff × (Albumin_g/L / 10) + 0.1)` where `coeff = 0.2` (standard) or `0.1` (CrCl < 10 mL/min): **Subtherapeutic (<10 mg/L)**, **Therapeutic (10–20)**, **Toxic (>20)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `phenytoin-toxicity-alert`, `free-level-recommended`, `incomplete-assessment`, `other`.

## 5. References

- Sheiner LB, Tozer TN. Clinical pharmacokinetics: the use of plasma concentrations of drugs. In: Melmon KL, Morrelli HF, eds. Clinical Pharmacology (2nd ed., 1978).
- Winter ME. Basic Clinical Pharmacokinetics (5th ed.) — Phenytoin protein-binding adjustment.
