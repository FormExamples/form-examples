# United States POLST — Portable Medical Orders

Structured United States Portable Orders for Life-Sustaining Treatment (National POLST) form — the US counterpart to the UK ReSPECT emergency care and treatment plan.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `united-states-polst-portable-medical-orders`
- **Summary:** National POLST form for serious illness: Section A (CPR), Section B (Medical Interventions), Section D (Medically Assisted Nutrition), consistency check, and statutory signatures.
- **PostgreSQL schema:** `united_states_polst_portable_medical_orders`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Validates National POLST structural consistency (Attempt CPR in Section A requires Full Treatment in Section B) and mandatory dual signatures (licensed clinician + patient or legally authorized surrogate). Bands: `valid-full-code`, `valid-dnr-order`, `invalid-conflict-or-unsigned`.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Sections A, B and D — Portable medical orders | Section A — Cardiopulmonary Resuscitation (when pulseless and apnoeic), Section B — Initial Treatment Orders (when patient has pulse and/or is breathing), Section D — Medically Assisted Nutrition (offer food by mouth if desired and tolerated; includes "Not discussed or no decision made") |
| 4 | Statutory signatures | Signed and dated by authorized healthcare professional (MD/DO/NP/PA per state law)?, Signed and dated by patient or legally authorized surrogate? |
| 5 | Clinical notes | Clinical notes |

## References

- National POLST Paradigm: National POLST Form & Clinician Guidance (polst.org).
