# Bishop Score for Cervical Ripening

Bedside implementation of the published Bishop Score (Bishop, Obstet Gynecol 1964; NICE NG207) guiding cervical ripening versus direct amniotomy/oxytocin induction of labour — companion to the Partogram.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `bishop-score-for-cervical-ripening`
- **Summary:** Pre-induction obstetric cervical readiness score (0–13): dilation, effacement, fetal station, consistency, and position.
- **PostgreSQL schema:** `bishop_score_for_cervical_ripening`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums dilation (0–3), effacement (0–3), fetal station (0–3), consistency (0–2), and position (0–2) for a total of 0–13 (complete assessment required): **Unfavourable (0–5)**, **Intermediate (6–7)**, **Favourable (>=8)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Bishop Score pelvic findings (0–13) | Cervical dilation, Cervical effacement, Fetal station, Cervical consistency, Cervical position |
| 4 | Clinical notes | Clinical notes |

## References

- Bishop EH. Pelvic scoring for elective induction. Obstet Gynecol. 1964;24:266–268.
- NICE Guideline NG207: Inducing labour (2021).
