# UK DVLA FEP1 Form — Epilepsy & Seizure Fitness to Drive

Structured UK DVLA FEP1 epilepsy/seizure notification aligned with Assessing Fitness to Drive — pairing with Epilepsy Review and completing the DVLA suite (B1, D4, DIAB1, FEP1, M1, V1).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `united-kingdom-driver-and-vehicle-licensing-agency-fep1-form`
- **Summary:** UK DVLA statutory epilepsy and first-seizure medical notification (Group 1 6/12-month rules, Group 2 5/10-year rules, and ASM withdrawal guidance).
- **PostgreSQL schema:** `united_kingdom_driver_and_vehicle_licensing_agency_fep1_form`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Evaluates licence group, seizure recency, ASM withdrawal, and structural brain lesion risk: **Meets Group 1 standards (0–1)**, **DVLA review / temporary cessation (2–3)**, **MUST NOT DRIVE — notify DVLA (>=4)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | DVLA FEP1 seizure & licence criteria | Driving licence entitlement, Seizure classification & recency, Active anti-seizure medication withdrawal/reduction within 6 months?, Structural brain lesion or epileptiform EEG (recurrence risk > 20%/yr)? |
| 4 | Clinical notes | Clinical notes |

## References

- DVLA: Assessing fitness to drive — a guide for medical professionals (Neurological disorders: Epilepsy and seizures chapter).
- DVLA Form FEP1 / FEP1V: Medical enquiry regarding epilepsy, fits, or blackouts.
