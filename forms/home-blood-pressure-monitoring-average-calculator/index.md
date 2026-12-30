# Home Blood Pressure Monitoring (HBPM) Average Calculator (NICE NG136)

Public-domain primary-care hypertension calculator aligned with NICE Guideline NG136 (Hypertension in adults) home blood pressure monitoring rules.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `home-blood-pressure-monitoring-average-calculator`
- **Summary:** Calculates NICE NG136 home blood pressure averages across Days 2–5 (excluding Day 1) classifying Normotensive (<135/85), Stage 1, Stage 2, and Severe (>=180/120) hypertension.
- **PostgreSQL schema:** `home_blood_pressure_monitoring_average_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Excludes Day 1 and averages Days 2–5 seated home BP means: **Normotensive (<135/85)**, **Stage 1 (135/85–149/94)**, **Stage 2 (>=150/95)**, **Severe / same-day review (>=180/120 mean or peak)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Days 2–5 daily home BP averages (Day 1 discarded) | Day 2 average systolic BP (mmHg), Day 2 average diastolic BP (mmHg), Day 3 average systolic BP (mmHg), Day 3 average diastolic BP (mmHg), Day 4 average systolic BP (mmHg)... |
| 4 | Clinical notes | Clinical notes |

## References

- NICE Guideline NG136: Hypertension in adults: diagnosis and management (2019 / updated 2023; HBPM diagnostic thresholds).
- British and Irish Hypertension Society (BIHS) Home Blood Pressure Monitoring Protocol.
