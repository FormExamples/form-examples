# Critical-Care Pain Observation Tool (CPOT)

Bedside implementation of the published Critical-Care Pain Observation Tool (CPOT; Gélinas et al., Am J Crit Care 2006; SCCM PADIS Guidelines) identifying clinically significant pain (CPOT >= 3) in critically ill patients unable to self-report.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `critical-care-pain-observation-tool`
- **Summary:** Validated ICU behavioural pain scale (0–8) for critically ill intubated or non-verbal adults: Facial expression, Body movements, Muscle tension, Ventilator/Vocalization.
- **PostgreSQL schema:** `critical_care_pain_observation_tool`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums four behavioural indicators (0–2 each, total 0–8): **No significant pain (0–2, complete only)**, **Significant pain (3–4)**, **Severe pain (5–8)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | CPOT behavioural indicators (0–2 each) | 1. Facial expression, 2. Body movements, 3. Muscle tension (passive flexion/extension of upper extremities), 4. Compliance with ventilator (intubated) OR vocalization (extubated) |
| 4 | Clinical notes | Clinical notes |

## References

- Gélinas C, Fillion L, Puntillo KA, Viens C, Fortier M. Validation of the Critical-Care Pain Observation Tool in adult patients. Am J Crit Care. 2006;15(4):420–427.
- Devlin JW et al. SCCM Clinical Practice Guidelines for the Prevention and Management of Pain, Agitation/Sedation, Delirium, Immobility, and Sleep Disruption (PADIS). Crit Care Med. 2018.
