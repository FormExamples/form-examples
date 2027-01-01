# HbA1c (IFCC ↔ DCCT) & Estimated Average Glucose (eAG) Calculator

Public-domain diabetes conversion calculator implementing the IFCC-DCCT Master Equation and Nathan et al. ADAG eAG equation (Diabetes Care 2008).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `hba1c-to-estimated-average-glucose-calculator`
- **Summary:** Converts IFCC HbA1c (mmol/mol) to DCCT (%) and ADAG Estimated Average Glucose (mmol/L & mg/dL) with NICE/ADA diagnostic cutoffs and RBC-turnover reliability guard.
- **PostgreSQL schema:** `hba1c_to_estimated_average_glucose_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Converts IFCC `mmol/mol` to `DCCT % = IFCC/10.929 + 2.15` and `eAG (mmol/L) = 1.59 × DCCT% − 2.59`: **Normal (<42 mmol/mol)**, **Prediabetes / NDH (42–47)**, **Diabetes range (48–74)**, **Markedly elevated (>=75)**.

When altered red-cell turnover is "yes", HbA1c cannot classify the patient. Below 48 mmol/mol the band is withheld (never "normal" or "prediabetes"). From 48 mmol/mol the band is kept as a warning, and the recommended action says not to diagnose or titrate from HbA1c and to confirm with glucose-based tests.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | HbA1c & assay reliability | HbA1c (IFCC mmol/mol), Pregnancy, haemolytic anaemia, recent transfusion, EPO, or haemoglobinopathy present? |
| 4 | Clinical notes | Clinical notes |

## References

- Nathan DM et al. Translating the A1C assay into estimated average glucose values (ADAG Study). Diabetes Care. 2008;31(8):1473–1478.
- NICE Guideline NG28: Type 2 diabetes in adults: management & WHO HbA1c diagnostic criteria.
