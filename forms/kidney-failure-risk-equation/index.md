# Kidney Failure Risk Equation (KFRE 4-Variable)

Point-of-care calculator implementing the published Tangri 4-variable Kidney Failure Risk Equation (Tangri et al., JAMA 2011; recalibrated non-North American baseline survival per Tangri et al., JAMA 2016 and NICE NG203).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `kidney-failure-risk-equation`
- **Summary:** Tangri 4-variable equation predicting 2-year and 5-year risk of kidney failure requiring replacement therapy in CKD stages 3–5 (NICE NG203).
- **PostgreSQL schema:** `kidney_failure_risk_equation`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes 2-year and 5-year predicted percentage risk of ESRD/KRT from age, sex, eGFR, and urine ACR (mg/mmol converted to mg/g via ×8.84). Primary score is 5-year risk (%): **Low (<3.0%)**, **Moderate (3.0–4.9%)**, **High (>=5.0%, NICE NG203 nephrology referral threshold)**. Also flags 2-year risk >=20% for KRT planning.

Urine ACR >=70 mg/mmol is a NICE NG203 nephrology referral criterion on its own (unless known to be caused by diabetes and already appropriately treated; the form does not record diabetes). It raises a high-priority `nephrology-referral-indicated` flag even when the equation cannot be calculated, and a calculated result below 5% is banded **high-risk** (refer), not low or moderate.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | KFRE 4-variable inputs | Age (years), Biological sex, eGFR (mL/min/1.73m²), Urine ACR (mg/mmol) |
| 4 | Clinical notes | Clinical notes |

## References

- Tangri N et al. A predictive model for progression of chronic kidney disease to kidney failure. JAMA. 2011;305(15):1553–1559.
- Tangri N et al. Multinational Assessment of Accuracy of Equations for Predicting Risk of Kidney Failure: A Meta-analysis. JAMA. 2016;315(2):164–174.
- NICE Guideline NG203: Chronic kidney disease: assessment and management (5% 5-year KFRE referral rule).
