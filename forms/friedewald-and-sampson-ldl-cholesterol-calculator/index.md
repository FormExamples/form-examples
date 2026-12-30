# LDL Cholesterol Calculator (Friedewald & NIH Sampson 2020)

Public-domain lipid calculator implementing Friedewald (Clin Chem 1972) and the NIH Sampson Equation (Sampson et al., JAMA Cardiol 2020) with Familial Hypercholesterolaemia (>=4.9 mmol/L) screening alerts.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `friedewald-and-sampson-ldl-cholesterol-calculator`
- **Summary:** Calculates LDL-C (mmol/L) and Non-HDL-C using Friedewald and NIH Sampson 2020 equations, automatically switching to Sampson when triglycerides >= 4.5 mmol/L.
- **PostgreSQL schema:** `friedewald_and_sampson_ldl_cholesterol_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes **LDL-C (mmol/L)** (Friedewald when TG < 4.5 mmol/L; NIH Sampson 2020 when TG >= 4.5 mmol/L) and **Non-HDL-C** (`TC − HDL`): **Optimal/near-optimal (<3.0)**, **Elevated (3.0–4.89)**, **Very high / FH screen (>=4.9)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Lipid panel inputs (SI mmol/L) | Total cholesterol (mmol/L), HDL cholesterol (mmol/L), Triglycerides (mmol/L) |
| 4 | Clinical notes | Clinical notes |

## References

- Friedewald WT, Levy RI, Fredrickson DS. Estimation of the concentration of low-density lipoprotein cholesterol in plasma, without use of the preparative ultracentrifuge. Clin Chem. 1972;18(6):499–502.
- Sampson M et al. A New Equation for Calculation of Low-Density Lipoprotein Cholesterol in Patients With Normolipidemia and/or Hypertriglyceridemia. JAMA Cardiol. 2020;5(5):540–548.
