# HOMA-IR Insulin Resistance Calculator

Public-domain endocrinology calculator implementing Matthews et al. HOMA-IR (Diabetologia 1985) with non-fasting invalidation guardrail.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `homa-ir-insulin-resistance-calculator`
- **Summary:** Homeostatic Model Assessment of Insulin Resistance ((Fasting Glucose mmol/L × Fasting Insulin µU/mL) ÷ 22.5) with mandatory fasting-state validation.
- **PostgreSQL schema:** `homa_ir_insulin_resistance_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `HOMA-IR = (Fasting Glucose_mmol × Fasting Insulin_µU/mL) / 22.5`: **Normal sensitivity (<1.9)**, **Early insulin resistance (1.9–2.89)**, **Significant insulin resistance (>=2.9)**, or **Non-fasting repeat required**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Paired fasting glucose & insulin | Fasting plasma glucose (mmol/L; divide mg/dL by 18), Fasting serum insulin (µU/mL or mU/L), Confirmed >= 8-hour overnight fast? |
| 4 | Clinical notes | Clinical notes |

## References

- Matthews DR et al. Homeostasis model assessment: insulin resistance and beta-cell function from fasting plasma glucose and insulin concentrations in man. Diabetologia. 1985;28(7):412–419.
- Wallace TM, Levy JC, Matthews DR. Use and abuse of HOMA modeling. Diabetes Care. 2004;27(6):1487–1495.
