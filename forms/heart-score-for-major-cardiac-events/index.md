# HEART Score for Major Cardiac Events

Bedside implementation of the published HEART Score (Six et al., 2008; Backus et al., 2013) scoring History, ECG, Age, Risk factors, and Troponin (each 0–2 points, total 0–10) for adults presenting with undifferentiated chest pain.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `heart-score-for-major-cardiac-events`
- **Summary:** Emergency department chest-pain risk stratification (0–10) predicting 6-week Major Adverse Cardiac Events (MACE).
- **PostgreSQL schema:** `heart_score_for_major_cardiac_events`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums five domains each scored 0, 1, or 2 (total 0–10): **Low risk (0–3):** 0.9–1.7% 6-week MACE (complete assessment required). **Moderate risk (4–6):** 12–17% MACE. **High risk (7–10):** 50–65% MACE.

A raised troponin (either category) or significant ST-segment deviation excludes the low-risk band whatever the total (HEART Pathway): a total of 0–3 with either finding is graded **moderate-risk** (admit/observe for serial troponins), with rule `R-HEART-OVERRIDE`, also when the assessment is incomplete.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | HEART Score domains | H — History, E — ECG, A — Age, R — Risk factors (HTN, hyperlipidaemia, DM, obesity, smoking, FHx, or known atherosclerosis), T — Initial troponin |
| 4 | Clinical notes | Clinical notes |

## References

- Six AJ, Backus BE, Kelder JC. Chest pain in the emergency room: value of the HEART score. Neth Heart J. 2008;16(6):191–196.
- Backus BE et al. A prospective validation of the HEART score for chest pain patients at the emergency department. Int J Cardiol. 2013;168(3):2153–2158.
