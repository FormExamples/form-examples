# ORBIT-AF Bleeding Risk Score

Public-domain implementation of the ORBIT-AF Bleeding Risk Score (O'Brien et al., Eur Heart J 2015; NICE NG196 recommended over HAS-BLED) — companion to CHA2DS2-VASc and HAS-BLED.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `orbit-bleeding-risk-score`
- **Summary:** NICE NG196 first-line five-item bleeding-risk score (0–7) for patients with atrial fibrillation starting or continuing oral anticoagulation.
- **PostgreSQL schema:** `orbit_bleeding_risk_score`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 5 weighted factors (0–7): **Low risk (0–2)**, **Medium risk (3)**, **High risk (4–7)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | ORBIT bleeding predictors (0–7) | O — Older age (>= 75 years), R — Reduced haemoglobin (<13 g/dL men, <12 g/dL women), haematocrit, or history of anaemia, B — Bleeding history (GI, intracranial, or major haemorrhagic event), I — Insufficient kidney function (eGFR < 60 mL/min/1.73m²), T — Treatment with antiplatelet agent (aspirin, clopidogrel, prasugrel, ticagrelor) |
| 4 | Clinical notes | Clinical notes |

## References

- O'Brien EC et al. The ORBIT bleeding score: a simple bedside score to assess bleeding risk in atrial fibrillation. Eur Heart J. 2015;36(46):3258–3264.
- NICE Guideline NG196: Atrial fibrillation: diagnosis and management (2021).
