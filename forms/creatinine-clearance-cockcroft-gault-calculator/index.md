# Creatinine Clearance Calculator (Cockcroft-Gault)

Public-domain implementation of the Cockcroft-Gault Equation (Cockcroft & Gault, Nephron 1976; MHRA / BNF drug-dosing standard for elderly patients, extremes of weight, and narrow-therapeutic-index drugs).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `creatinine-clearance-cockcroft-gault-calculator`
- **Summary:** Drug-dosing creatinine clearance calculator (mL/min) for DOACs, antimicrobials, LMWH, and chemotherapy using actual, ideal, or adjusted body weight.
- **PostgreSQL schema:** `creatinine_clearance_cockcroft_gault_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `CrCl = ((140 − Age) × Weight_kg) / (72 × (SCr_µmol/L / 88.4)) × (0.85 if female)`: **Normal/Mild (>=60 mL/min)**, **Moderate (30–59)**, **Severe (15–29)**, **Kidney failure (<15)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Cockcroft-Gault dosing inputs | Age (years), Dosing body weight (kg — actual, IBW, or AdjBW), Serum creatinine (µmol/L; multiply mg/dL by 88.4), Biological sex |
| 4 | Clinical notes | Clinical notes |

## References

- Cockcroft DW, Gault MH. Prediction of creatinine clearance from serum creatinine. Nephron. 1976;16(1):31–41.
- MHRA Drug Safety Update: Direct-acting oral anticoagulants (DOACs): reminder of bleeding risk and importance of Cockcroft-Gault CrCl for dosing.
