# Richmond Agitation-Sedation Scale (RASS)

Public-domain implementation of the Richmond Agitation-Sedation Scale (Sessler et al., Am J Respir Crit Care Med 2002) for titrating ICU sedation, identifying acute agitation, and gating delirium screening.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `richmond-agitation-sedation-scale`
- **Summary:** Ten-level critical-care sedation and agitation scale (-5 Unarousable to +4 Combative) paired with CAM-ICU delirium screening readiness.
- **PostgreSQL schema:** `richmond_agitation_sedation_scale`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Assigns a single validated level from **+4 (Combative)** to **-5 (Unarousable)**: `agitated-or-combative` (+2 to +4), `restless` (+1), `target-alert-or-light-sedation` (0 to -2, complete only), `moderate-to-deep-sedation` (-3 to -4), `unarousable` (-5).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | RASS observation | Observed RASS level, Alignment with ordered RASS target |
| 4 | Clinical notes | Clinical notes |

## References

- Sessler CN et al. The Richmond Agitation-Sedation Scale: validity and reliability in adult intensive care unit patients. Am J Respir Crit Care Med. 2002;166(10):1338–1344.
- Devlin JW et al. Clinical Practice Guidelines for the Prevention and Management of Pain, Agitation/Sedation, Delirium, Immobility, and Sleep Disruption in Adult Patients in the ICU (PADIS). Crit Care Med. 2018.
