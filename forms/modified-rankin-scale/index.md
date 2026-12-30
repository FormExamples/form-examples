# Modified Rankin Scale (mRS) for Neurologic Disability

Public-domain implementation of the Modified Rankin Scale (van Swieten et al., Stroke 1988) — pairing directly with Stroke Assessment (NIHSS), ROSIER, and ABCD2.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `modified-rankin-scale`
- **Summary:** Standard 0–6 global disability outcome scale for pre-morbid baseline, discharge, and 90-day stroke and neuro-rehabilitation follow-up.
- **PostgreSQL schema:** `modified_rankin_scale`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Assigns grade **0–6**: **Functional independence (0–2)**, **Moderate disability (3)**, **Moderately severe / severe dependency (4–5)**, **Deceased (6)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Modified Rankin Scale grade | Modified Rankin Scale (mRS) grade, Assessment timepoint |
| 4 | Clinical notes | Clinical notes |

## References

- van Swieten JC et al. Interobserver agreement for the assessment of handicap in stroke patients. Stroke. 1988;19(5):604–607.
- Banks JL, Marotta CA. Outcomes validity and reliability of the modified Rankin scale: implications for stroke clinical trials. Stroke. 2007;38(3):1091–1096.
