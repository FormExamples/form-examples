# Paediatric Weight-Based Dose & Liquid Volume Calculator

Public-domain paediatric prescribing safety calculator implementing mg/kg/day divided dosing, liquid mL conversion, and BNFc / AAP adult-ceiling cap guardrails.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `paediatric-weight-based-dose-calculator`
- **Summary:** Calculates single paediatric dose (mg) and oral suspension volume (mL per dose) from mg/kg/day and mg/5 mL strength with mandatory adult maximum-dose ceiling cap.
- **PostgreSQL schema:** `paediatric_weight_based_dose_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `Single Dose (mg) = min((Weight × mg/kg/day) / Doses_per_day, Adult_Max_Single_Dose)` and `Volume (mL) = (Single_Dose / Strength_mg_per_5mL) × 5`.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Weight, regimen & liquid strength | Child measured weight (kg), Target daily dose (mg/kg/day), Number of divided doses per day (1–6), Adult maximum single dose cap (mg), Oral suspension strength (mg per 5 mL) |
| 4 | Clinical notes | Clinical notes |

## References

- British National Formulary for Children (BNFc): Guidance on prescribing in children & weight-based dosing.
- American Academy of Pediatrics (AAP) Policy Statement: Metric Units and the Preferred Dosing of Orally Administered Liquid Medications. Pediatrics. 2015.
