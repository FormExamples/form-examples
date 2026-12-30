# Revised Cardiac Risk Index (Lee RCRI)

Public-domain implementation of the Lee Revised Cardiac Risk Index (Lee et al., Circulation 1999; CCS 2017 & ESC 2022 perioperative guidelines) — companion to Pre-Operative Assessment and Perioperative Optimization.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `revised-cardiac-risk-index`
- **Summary:** Six-point preoperative cardiovascular risk index estimating 30-day major adverse cardiac events (MACE) after non-cardiac surgery.
- **PostgreSQL schema:** `revised_cardiac_risk_index`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 6 equally weighted binary predictors (0–6): **Class I / Low (0)**, **Class II / Moderate (1)**, **Class III / Elevated (2)**, **Class IV / High (>=3)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Six RCRI risk predictors | High-risk surgery (intraperitoneal, intrathoracic, or suprainguinal vascular), History of ischaemic heart disease (MI, positive stress test, angina, nitrates, or Q waves), History of congestive heart failure, History of cerebrovascular disease (stroke or TIA), Preoperative insulin treatment for diabetes mellitus... |
| 4 | Clinical notes | Clinical notes |

## References

- Lee TH et al. Derivation and prospective validation of a simple index for prediction of cardiac risk of major noncardiac surgery. Circulation. 1999;100(10):1043–1049.
- Duceppe E et al. Canadian Cardiovascular Society Guidelines on Perioperative Cardiac Risk Assessment and Management for Patients Who Undergo Noncardiac Surgery. Can J Cardiol. 2017;33(1):17–32.
