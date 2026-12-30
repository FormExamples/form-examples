# FINDRISC Type 2 Diabetes Risk Score

Published Finnish Diabetes Risk Score (FINDRISC; Lindström & Tuomilehto, Diabetes Care 2003) endorsed by IDF and NICE PH38 for non-invasive type 2 diabetes risk stratification.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `findrisc-type-2-diabetes-risk-score`
- **Summary:** Finnish Diabetes Risk Score (0–26): eight non-invasive items estimating 10-year risk of developing type 2 diabetes.
- **PostgreSQL schema:** `findrisc_type_2_diabetes_risk_score`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums eight weighted items (total 0–26): **Low (<7, complete only; ~1%)**, **Slightly elevated (7–11; ~4%)**, **Moderate (12–14; ~17%)**, **High (15–20; ~33%)**, **Very high (>20; ~50%)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | FINDRISC 8 risk questions (0–26) | 1. Age, 2. Body Mass Index (BMI), 3. Waist circumference, 4. Usually at least 30 minutes of physical activity daily?, 5. How often do you eat vegetables, fruit, or berries?... |
| 4 | Clinical notes | Clinical notes |

## References

- Lindström J, Tuomilehto J. The Diabetes Risk Score: a practical tool to predict type 2 diabetes risk. Diabetes Care. 2003;26(3):725–731.
- NICE Public Health Guideline PH38: Type 2 diabetes: prevention in people at high risk.
