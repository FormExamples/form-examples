# Simplified PESI (sPESI) Score for Pulmonary Embolism

Bedside implementation of the published Simplified Pulmonary Embolism Severity Index (sPESI; Jiménez et al., Arch Intern Med 2010), recommended by NICE NG158 and ESC PE guidelines as the downstream companion to Wells PE and PERC.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `simplified-pesi-score-for-pulmonary-embolism`
- **Summary:** Six-variable acute PE mortality risk stratification (0–6) guiding inpatient vs outpatient management after PE confirmation.
- **PostgreSQL schema:** `simplified_pesi_score_for_pulmonary_embolism`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Awards +1 point for each of six criteria (total 0–6): Age >80, Cancer, Chronic cardiopulmonary disease, HR >=110, SBP <100, SpO2 <90%. **Low risk (0, complete only):** ~1.0% 30-day mortality (outpatient candidate). **High risk (>=1):** ~10.9% 30-day mortality (inpatient management).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | sPESI criteria (each +1 point) | Age > 80 years?, History of cancer?, History of chronic heart failure or chronic pulmonary disease?, Heart rate >= 110 beats/min?, Systolic blood pressure < 100 mmHg?... |
| 4 | Clinical notes | Clinical notes |

## References

- Jiménez D et al. Simplification of the Pulmonary Embolism Severity Index for Prognostication in Patients With Acute Symptomatic Pulmonary Embolism. Arch Intern Med. 2010;170(15):1383–1389.
- NICE Guideline NG158: Venous thromboembolic diseases: diagnosis, management and thrombophilia testing.
- ESC Guidelines on the diagnosis and management of acute pulmonary embolism (2019).
