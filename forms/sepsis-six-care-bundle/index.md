# Sepsis Six 1-Hour Care Bundle

Bedside clinical safety checklist for the UK Sepsis Trust / NICE NG51 Sepsis Six 1-hour care bundle — the action-bundle companion to NEWS2, qSOFA, and SOFA.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `sepsis-six-care-bundle`
- **Summary:** UK Sepsis Trust / NICE NG51 1-hour resuscitation bundle: Give 3 (O₂, IV antibiotics, IV fluids) + Take 3 (blood cultures, lactate, urine output).
- **PostgreSQL schema:** `sepsis_six_care_bundle`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Tracks completion of all six 1-hour elements (score 0–6; complete checklist required): **Bundle complete (6/6)**, **Bundle incomplete — urgent (4–5/6)**, **Critical bundle breach (<4/6)**, with red flags for overdue IV antibiotics, unmeasured lactate, or pending O₂/fluid resuscitation.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Sepsis Six 1-hour elements (Give 3 / Take 3) | 1. Give oxygen to maintain target SpO2 (94–98% / 88–92%), 2. Take blood cultures (and source cultures), 3. Give broad-spectrum IV antibiotics, 4. Give IV fluid resuscitation bolus (if hypotensive / lactate >=2), 5. Take serum lactate (and serial repeat if >=2 mmol/L)... |
| 4 | Clinical notes | Clinical notes |

## References

- UK Sepsis Trust: Clinical Toolkits (Sepsis Six 1-Hour Bundle).
- NICE Guideline NG51: Suspected sepsis: recognition, diagnosis and early management (updated 2024).
- Surviving Sepsis Campaign International Guidelines (2021).
