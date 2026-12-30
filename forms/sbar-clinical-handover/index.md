# SBAR Clinical Handover & Escalation

Structured clinical communication and shift-handover tool based on the NHS England / IHI SBAR framework, checking all four handover domains, escalation urgency, closed-loop read-back, and pending critical investigations.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `sbar-clinical-handover`
- **Summary:** Structured Situation-Background-Assessment-Recommendation handover and clinical escalation form with closed-loop read-back and pending-result safety checks.
- **PostgreSQL schema:** `sbar_clinical_handover`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Scores SBAR section completeness (0–4) and escalation urgency (`routine-complete`, `urgent-handover`, `immediate-escalation`), flagging missing read-back confirmation or pending critical results.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | SBAR structured communication | S — Situation (who you are, patient, exact concern/reason for call), B — Background (admission diagnosis, key history, baseline status, meds/allergies), A — Assessment (current NEWS2/vitals, clinical impression, what you think is happening), R — Recommendation (exact action, investigation, or bedside review timeframe needed) |
| 4 | Urgency & closed-loop confirmation | Escalation / handover urgency, Closed-loop read-back confirmed by receiving clinician?, Are critical laboratory or imaging results pending? |
| 5 | Clinical notes | Clinical notes |

## References

- NHS England / NHS Institute for Innovation and Improvement: SBAR Implementation and Training Guide.
- Institute for Healthcare Improvement (IHI): SBAR Tool: Situation-Background-Assessment-Recommendation.
