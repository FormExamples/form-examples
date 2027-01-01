# STOP-BANG Sleep Apnoea Screening Questionnaire

Implementation of the STOP-Bang questionnaire, © University Health Network, all rights reserved (permission is needed to use it); (Chung et al., Anesthesiology 2008 / 2012) — pairing directly with Sleep Study Test Request/Result and Pre-Operative Assessment.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `stop-bang-sleep-apnoea-screening`
- **Summary:** Eight-item obstructive sleep apnoea (OSA) screening tool for preoperative clinics and primary care with Chung two-step high-risk criteria.
- **PostgreSQL schema:** `stop_bang_sleep_apnoea_screening`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 8 binary STOP-BANG items (0–8): **Low risk (0–2)**, **Intermediate risk (3–4)**, **High risk (5–8, or 2 or more of the 4 STOP items with male sex, BMI >35 or neck >40 cm)**, the published two-step rule, which also raises the perioperative flag.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | STOP-BANG 8-item screen | S — Loud snoring (louder than talking or heard through closed doors), T — Often feel tired, fatigued, or sleepy during daytime, O — Anyone observed you stop breathing or choking/gasping during sleep, P — Treated or being treated for high blood pressure, B — BMI more than 35 kg/m²... |
| 4 | Clinical notes | Clinical notes |

## References

- Chung F et al. STOP questionnaire: a tool to screen patients for obstructive sleep apnea. Anesthesiology. 2008;108(5):812–821.
- Chung F et al. High STOP-Bang score indicates a high probability of obstructive sleep apnoea. Br J Anaesth. 2012;108(5):768–775.
