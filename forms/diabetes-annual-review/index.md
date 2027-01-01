# Diabetes Annual Review

A UK NHS primary-care Diabetes Annual Review aligned with NICE NG28, NG17, NG19, and the National Diabetes Audit 8 care processes.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `diabetes-annual-review`
- **Summary:** Structured NHS 8-care-process diabetes annual review covering HbA1c, hypoglycaemia, BP, renal uACR/eGFR, foot risk, eye screening, and lipid management.
- **PostgreSQL schema:** `diabetes_annual_review`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Scores glycaemic control (HbA1c), severe hypoglycaemia, BP target, albuminuria/renal risk, foot risk status, retinal screening currency, and lipid/cardiorenal therapy review. Bands: `on-target` (0, complete only), `needs-intensification` (1–4), `high-risk-urgent-review` (>=5, or any active foot ulcer or severe hypoglycaemia).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Glycaemic control & hypoglycaemia | Latest HbA1c result, Severe hypoglycaemia or impaired awareness in past 12 months? |
| 4 | Blood pressure & renal status | Blood pressure at target (<=140/90 mmHg)?, Elevated urine ACR (>=3 mg/mmol) or progressive eGFR decline? |
| 5 | Foot, retinal & lipid care processes | Diabetic foot examination risk status, Diabetic eye screening up to date?, Lipid profile and statin/SGLT2i therapy reviewed? |
| 6 | Clinical notes | Clinical notes |

## References

- NICE Guideline NG28: Type 2 diabetes in adults: management.
- NICE Guideline NG19: Diabetic foot problems: prevention and management.
- NHS England National Diabetes Audit: 8 Care Processes.
