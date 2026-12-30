# Creatinine Clearance Calculator (Cockcroft-Gault) — Living Domain Specification

## 1. Purpose

Public-domain implementation of the Cockcroft-Gault Equation (Cockcroft & Gault, Nephron 1976; MHRA / BNF drug-dosing standard for elderly patients, extremes of weight, and narrow-therapeutic-index drugs).

## 2. Data Model

Stored in PostgreSQL schema `creatinine_clearance_cockcroft_gault_calculator` with relational tables `patient`, `clinician`, `cockcroft_gault`, `cockcroft_gault_grade`, `cockcroft_gault_grade_rule`, and `cockcroft_gault_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `CrCl = ((140 − Age) × Weight_kg) / (72 × (SCr_µmol/L / 88.4)) × (0.85 if female)`: **Normal/Mild (>=60 mL/min)**, **Moderate (30–59)**, **Severe (15–29)**, **Kidney failure (<15)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `renal-drug-dosing-alert`, `incomplete-assessment`, `other`.

## 5. References

- Cockcroft DW, Gault MH. Prediction of creatinine clearance from serum creatinine. Nephron. 1976;16(1):31–41.
- MHRA Drug Safety Update: Direct-acting oral anticoagulants (DOACs): reminder of bleeding risk and importance of Cockcroft-Gault CrCl for dosing.
