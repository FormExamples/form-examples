# ABCD2 Score for TIA Stroke Risk

Published ABCD2 clinical prediction score (Johnston et al., Lancet 2007) estimating 2-day, 7-day, and 90-day stroke risk after TIA, accompanied by the NICE NG128 safety caveat that all suspected TIAs warrant urgent specialist review.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `abcd2-score-for-tia-stroke-risk`
- **Summary:** Early stroke risk stratification (0–7) after suspected Transient Ischaemic Attack (Age, BP, Clinical features, Duration, Diabetes).
- **PostgreSQL schema:** `abcd2_score_for_tia_stroke_risk`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Scores Age >=60 (+1), BP >=140/90 (+1), Clinical features (unilateral weakness +2, speech disturbance without weakness +1), Duration (>=60 min +2, 10–59 min +1), and Diabetes (+1) for a total of 0–7. **Low (0–3)**, **Moderate (4–5)**, **High (6–7)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | ABCD2 criteria | A — Age >= 60 years?, B — Initial blood pressure >= 140/90 mmHg?, C — Clinical features, D — Duration of TIA symptoms, D — Diabetes mellitus? |
| 4 | Clinical notes | Clinical notes |

## References

- Johnston SC et al. Validation and refinement of scores to predict very early stroke risk after transient ischaemic attack. Lancet. 2007;369(9558):283–292.
- NICE Guideline NG128: Stroke and transient ischaemic attack in over 16s: diagnosis and initial management.
