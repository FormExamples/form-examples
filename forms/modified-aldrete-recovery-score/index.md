# Modified Aldrete Post-Anaesthesia Recovery Score

Public-domain implementation of the Modified Aldrete Score (Aldrete, J Clin Anesth 1995) — direct physiological discharge gate companion to Post-Anaesthesia Care Unit Record.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `modified-aldrete-recovery-score`
- **Summary:** Five-domain physiological PACU discharge readiness score (0–10) evaluating activity, respiration, circulation, consciousness, and SpO₂.
- **PostgreSQL schema:** `modified_aldrete_recovery_score`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 5 physiological domains (0–2 each, total 0–10; higher is more recovered and requires complete scoring): **Ready for PACU discharge (9–10)**, **Continue PACU monitoring (7–8)**, **Urgent anaesthetic review (0–6)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Modified Aldrete 5 domains (0–10) | Activity, Respiration, Circulation (Blood Pressure), Consciousness, Oxygen Saturation (SpO₂) |
| 4 | Clinical notes | Clinical notes |

## References

- Aldrete JA. The post-anesthesia recovery score revisited. J Clin Anesth. 1995;7(1):89–91.
- Association of Anaesthetists. Immediate Post-anaesthesia Recovery 2013.
