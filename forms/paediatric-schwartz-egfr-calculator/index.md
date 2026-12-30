# Paediatric eGFR Calculator (Bedside Schwartz Equation)

Public-domain paediatric nephrology calculator implementing the Bedside Schwartz Equation (Schwartz et al., JASN 2009; KDIGO 2024 CKD Guideline) — paediatric counterpart to adult CKD-EPI eGFR.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `paediatric-schwartz-egfr-calculator`
- **Summary:** Estimates paediatric glomerular filtration rate (mL/min/1.73m²) for ages 1–16 years using the IDMS-traceable Bedside Schwartz Equation (36.5 × Height_cm / SCr_µmol/L).
- **PostgreSQL schema:** `paediatric_schwartz_egfr_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `eGFR = 36.5 × Height_cm / SCr_µmol/L` (`= 0.413 × Height_cm / SCr_mg/dL`): **G1 Normal (>=90)**, **G2 Mildly decreased (60–89)**, **G3 Moderate (30–59)**, **G4–G5 Severe (<30)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Child height & serum creatinine | Child height / length (cm), Serum creatinine (µmol/L; multiply mg/dL by 88.4) |
| 4 | Clinical notes | Clinical notes |

## References

- Schwartz GJ et al. New equations to estimate GFR in children with CKD. J Am Soc Nephrol. 2009;20(3):629–637.
- KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease.
