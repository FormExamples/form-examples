# UK DVLA FEP1 Form — Epilepsy & Seizure Fitness to Drive — Living Domain Specification

## 1. Purpose

Structured UK DVLA FEP1 epilepsy/seizure notification aligned with Assessing Fitness to Drive — pairing with Epilepsy Review and completing the DVLA suite (B1, D4, DIAB1, FEP1, M1, V1).

## 2. Data Model

Stored in PostgreSQL schema `united_kingdom_driver_and_vehicle_licensing_agency_fep1_form` with relational tables `patient`, `clinician`, `uk_dvla_fep1`, `uk_dvla_fep1_grade`, `uk_dvla_fep1_grade_rule`, and `uk_dvla_fep1_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Evaluates licence group, seizure recency, ASM withdrawal, and structural brain lesion risk: **Meets Group 1 standards (0–1)**, **DVLA review / temporary cessation (2–3)**, **MUST NOT DRIVE — notify DVLA (>=4)**.

Every Group 2 driver on this form gets the Group 2 flag: twelve months seizure-free does not show the 5 or 10 years free of seizures and medication that Group 2 needs.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `statutory-seizure-bar`, `group-2-ten-year-bar`, `incomplete-assessment`, `other`.

## 5. References

- DVLA: Assessing fitness to drive — a guide for medical professionals (Neurological disorders: Epilepsy and seizures chapter).
- DVLA Form FEP1 / FEP1V: Medical enquiry regarding epilepsy, fits, or blackouts.
