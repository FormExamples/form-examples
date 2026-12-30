# LEMON & Mallampati Difficult Airway Assessment

Public-domain implementation of the LEMON airway assessment method (Reed et al., Emerg Med J 2005; Walls Manual of Emergency Airway Management; DAS guidelines).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `difficult-airway-lemon-assessment`
- **Summary:** Structured pre-intubation airway risk assessment combining LEMON criteria (Look, Evaluate 3-3-2, Mallampati, Obstruction/Obesity, Neck mobility).
- **PostgreSQL schema:** `difficult_airway_lemon_assessment`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Scores five LEMON anatomical domains (0–10): **Low risk (0–1)**, **Moderate risk (2–4)**, **High risk (>=5)**, with immediate CICO alert on upper airway obstruction.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | LEMON airway criteria (0–10) | L — Look externally, E — Evaluate 3-3-2 rule, M — Modified Mallampati class, O — Obstruction or Obesity, N — Neck mobility |
| 4 | Clinical notes | Clinical notes |

## References

- Reed MJ, Dunn MJG, McKeown DW. Can an airway assessment score predict difficulty at intubation in the emergency department? Emerg Med J. 2005;22(2):99–102.
- Frerk C et al. Difficult Airway Society 2015 guidelines for management of unanticipated difficult intubation in adults. Br J Anaesth. 2015;115(6):827–848.
