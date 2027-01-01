# Corrected Sodium & Serum Osmolality Calculator

Open inpatient electrolyte calculator implementing Katz (NEJM 1973) hyperglycaemia-corrected sodium and SI calculated serum osmolality / osmolar gap — completing the acid-base & electrolyte trio alongside Anion Gap and Corrected Calcium.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `corrected-sodium-and-serum-osmolality-calculator`
- **Summary:** Katz hyperglycaemia-corrected sodium, calculated serum osmolality (2×Na + Glucose + Urea), and osmolar gap for HHS, dysnatraemia, and toxic-alcohol screening.
- **PostgreSQL schema:** `corrected_sodium_and_serum_osmolality_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes **Katz Corrected Na⁺** (`Na + 0.288 × max(0, Glucose_mmol − 5.55)`), **Calculated Osmolality** (`2×Na + Glucose + Urea` in mmol/L), and **Osmolar Gap** (`Measured − Calculated`). Flags osmolar gap >10 mOsm/kg (toxic alcohols), severe dysnatraemia (<125 or >155 mmol/L), and HHS hyperosmolality (calculated >=320 mOsm/kg, JBDS-IP 2022). Glucose below 4.0 mmol/L raises a high-priority hypoglycaemia flag (category `other`, JBDS-IP hypoglycaemia guideline), even on an incomplete assessment, and the normal band is withheld. Thresholds are compared on unrounded values.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Serum chemistry inputs (SI mmol/L) | Measured sodium (mmol/L), Serum glucose (mmol/L), Serum urea (mmol/L), Measured serum osmolality (mOsm/kg) |
| 4 | Clinical notes | Clinical notes |

## References

- Katz MA. Hyperglycemia-induced hyponatremia — calculation of expected serum sodium depression. N Engl J Med. 1973;289(16):843–844.
- JBDS-IP. The Management of Hyperosmolar Hyperglycaemic State (HHS) in Adults (2022).
