# UK DVLA D4 Form — Group 2 (Lorry/Bus) Medical Examination

Structured UK Driver and Vehicle Licensing Agency (DVLA) Form D4 Medical Examination Report for Group 2 (bus and lorry) vocational licence applications and renewals.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `united-kingdom-driver-and-vehicle-licensing-agency-d4-form`
- **Summary:** Comprehensive UK DVLA Group 2 (HGV/PCV) medical examination covering vision, neurology, cardiac/BP, sleep apnoea, psychiatric/substance, and musculoskeletal standards.
- **PostgreSQL schema:** `united_kingdom_driver_and_vehicle_licensing_agency_d4_form`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Evaluates the six core DVLA D4 examination sections (vision, neurology, cardiovascular/BP <180/100, sleep apnoea/sleepiness, psychiatric/substance, musculoskeletal). Any major section failure (>=3) triggers `refer-dvla-do-not-drive-group2`; clean completion yields `meets-group2-d4-standards`.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | DVLA D4 examination sections | Section 1 — Vision (Snellen >=6/7.5 better eye, >=6/60 worse eye, full Group 2 visual field)?, Section 2 — Nervous system clear (no seizure, stroke/TIA, blackouts, Parkinson's, dementia)?, Section 4–5 — Cardiac & BP clear (resting BP persistently <180/100 mmHg, no disqualifying ACS/arrhythmia/ICD)?, Section 3 — No untreated obstructive sleep apnoea or excessive daytime sleepiness?, Section 6 — Psychiatric & alcohol/substance history clear?... |
| 4 | Clinical notes | Clinical notes |

## References

- DVLA Form D4: Medical examination report for a Group 2 (bus or lorry) licence.
- DVLA: Assessing fitness to drive — a guide for medical professionals (Group 2 standards).
