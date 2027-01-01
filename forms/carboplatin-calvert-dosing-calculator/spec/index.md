# Carboplatin Calvert Formula AUC Dosing Calculator — Living Domain Specification

## 1. Purpose

Public-domain oncology SACT calculator implementing the Calvert Formula (Calvert et al., J Clin Oncol 1989) with FDA/GOG 2010 GFR cap at 125 mL/min to prevent fatal myelosuppression.

## 2. Data Model

Stored in PostgreSQL schema `carboplatin_calvert_dosing_calculator` with relational tables `patient`, `clinician`, `calvert_carboplatin`, `calvert_carboplatin_grade`, `calvert_carboplatin_grade_rule`, and `calvert_carboplatin_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `Dose (mg) = Target AUC × (min(GFR, 125) + 25)`: **Standard Calvert dose**, **Capped at GFR 125 limit**, or **Severe renal hold review (GFR < 30)**.

A GFR below 30 mL/min holds the dose for review (UK SmPC contraindication).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `fda-gfr-125-cap-applied`, `severe-renal-sact-hold`, `incomplete-assessment`, `other`.

## 5. References

- Calvert AH et al. Carboplatin dosage: prospective evaluation of a simple formula based on renal function. J Clin Oncol. 1989;7(11):1748–1756.
- US FDA / Gynecologic Oncology Group (GOG) Carboplatin Dosing Guidance: Mandatory 125 mL/min GFR cap with IDMS-calibrated creatinine.
