# 4Ts Score for Heparin-Induced Thrombocytopenia (HIT)

Bedside implementation of the published 4Ts Score (Lo et al., J Thromb Haemost 2006; ASH 2018 HIT Guidelines) guiding immediate heparin cessation, alternative anticoagulation, and anti-PF4 immunoassay ordering.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `four-ts-score-for-heparin-induced-thrombocytopenia`
- **Summary:** Pre-test probability scoring system (0–8) for immune-mediated heparin-induced thrombocytopenia: Thrombocytopenia, Timing, Thrombosis, oTher causes.
- **PostgreSQL schema:** `four_ts_score_for_heparin_induced_thrombocytopenia`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums four domains each scored 0, 1, or 2 (total 0–8): **Low (0–3, complete only)**, **Intermediate (4–5)**, **High (6–8)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | The 4Ts criteria (0–2 points each) | 1. Thrombocytopenia, 2. Timing of platelet count fall, 3. Thrombosis or other sequelae, 4. Other causes for thrombocytopenia |
| 4 | Clinical notes | Clinical notes |

## References

- Lo GK et al. Evaluation of pretest clinical score (4 T's) for the diagnosis of heparin-induced thrombocytopenia in two clinical settings. J Thromb Haemost. 2006;4(4):759–765.
- Cuker A et al. American Society of Hematology 2018 guidelines for management of venous thromboembolism: heparin-induced thrombocytopenia. Blood Adv. 2018;2(22):3360–3392.
