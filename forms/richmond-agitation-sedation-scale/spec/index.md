# Richmond Agitation-Sedation Scale (RASS) — Living Domain Specification

## 1. Purpose

Public-domain implementation of the Richmond Agitation-Sedation Scale (Sessler et al., Am J Respir Crit Care Med 2002) for titrating ICU sedation, identifying acute agitation, and gating delirium screening.

## 2. Data Model

Stored in PostgreSQL schema `richmond_agitation_sedation_scale` with relational tables `patient`, `clinician`, `rass_assessment`, `rass_assessment_grade`, `rass_assessment_grade_rule`, and `rass_assessment_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Assigns a single validated level from **+4 (Combative)** to **-5 (Unarousable)**: `agitated-or-combative` (+2 to +4), `restless` (+1), `target-alert-or-light-sedation` (0 to -2, complete only), `moderate-to-deep-sedation` (-3 to -4), `unarousable` (-5).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `acute-agitation-safety`, `deep-sedation-alert`, `off-sedation-target`, `incomplete-assessment`, `other`.

## 5. References

- Sessler CN et al. The Richmond Agitation-Sedation Scale: validity and reliability in adult intensive care unit patients. Am J Respir Crit Care Med. 2002;166(10):1338–1344.
- Devlin JW et al. Clinical Practice Guidelines for the Prevention and Management of Pain, Agitation/Sedation, Delirium, Immobility, and Sleep Disruption in Adult Patients in the ICU (PADIS). Crit Care Med. 2018.
