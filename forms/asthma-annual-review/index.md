# Asthma Annual Review

A UK NHS primary-care Asthma Annual Review aligned with BTS/NICE/SIGN NG245 (2024) and QOF asthma indicators — completing the primary-care chronic disease annual review suite.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `asthma-annual-review`
- **Summary:** Structured primary-care annual asthma review combining RCP Three Questions, SABA overuse, exacerbation risk, inhaler technique, and PAAP checks.
- **PostgreSQL schema:** `asthma_annual_review`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Scores symptom control via the Royal College of Physicians Three Questions (0–3), SABA overuse (+2), oral steroid courses (+1 or +3), recent ED/hospital admission (+3), and care-process gaps (inhaler technique +1, missing PAAP +1). Bands: `well-controlled` (0–1, complete only), `partially-controlled` (2–4), `high-risk-uncontrolled` (>=5).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | RCP Three Questions (past month) | Have you had difficulty sleeping because of your asthma symptoms?, Have you had your usual asthma symptoms during the day?, Has your asthma interfered with your usual activities? |
| 4 | Exacerbation & reliever risk | Collected >=3 SABA reliever inhalers in past 12 months?, Oral corticosteroid courses for asthma in past 12 months, ED attendance or hospital admission for asthma in past 12 months? |
| 5 | Care processes (inhaler & PAAP) | Observed inhaler technique satisfactory?, Written personalized asthma action plan (PAAP) up to date? |
| 6 | Clinical notes | Clinical notes |

## References

- BTS / NICE / SIGN Guideline NG245: Asthma: diagnosis, monitoring and chronic asthma management (2024).
- Royal College of Physicians: Why Asthma Still Kills (NRAD) & RCP Three Questions.
