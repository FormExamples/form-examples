# Blood Transfusion Administration Record

Bedside haemovigilance and blood component administration checklist aligned with British Society for Haematology (BSH) and Serious Hazards of Transfusion (SHOT) guidelines — the clinical administration partner to Blood Cross-Match Test Request and Result.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `blood-transfusion-administration-record`
- **Summary:** Bedside two-person verification, pre/15-min/4-hour safety monitoring, and acute transfusion reaction escalation checklist (BSH / SHOT).
- **PostgreSQL schema:** `blood_transfusion_administration_record`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Enforces zero-tolerance bedside identity, ABO/RhD compatibility, expiry/visual integrity, special requirements, consent, and baseline observation gates. Classifies into `safe-completed` (complete checks + no reaction), `pause-clinical-review` (mild febrile/allergic reaction), `do-not-transfuse` (any failed safety check), or `stop-emergency-reaction` (suspected severe reaction).

A missed 15-minute observation set or a breach of the 4-hour window gives
`pause-clinical-review`. A blank component type, unit donation number or
4-hour answer leaves the record incomplete, never `safe-completed`.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier, Blood component, Unit donation / ISBT-128 number |
| 3 | Pre-transfusion bedside safety checks | Positive patient identity & wristband matched by bedside checker(s)?, ABO/RhD compatibility & unit donation number match prescription and lab label?, Component in date, intact pack, no clots/discolouration/leaks?, Special requirements verified (irradiated, CMV-neg, phenotype-matched)?, Patient consent for blood transfusion documented? |
| 4 | Observations & transfusion reactions | Baseline pre-transfusion vitals recorded (within 60 min)?, 15-minute post-start vitals recorded?, Completed within 4 hours of removal from controlled storage?, Suspected acute transfusion reaction |
| 5 | Clinical notes | Clinical notes |

## References

- British Society for Haematology (BSH): Guideline on the Administration of Blood Components (2017; updated 2023).
- Serious Hazards of Transfusion (SHOT) UK Annual Haemovigilance Reports.
- NICE Guideline NG24: Blood transfusion.
