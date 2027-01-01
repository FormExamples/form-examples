# UK DVLA DIAB1 Form — Diabetes Medical Fitness to Drive

Structured UK Driver and Vehicle Licensing Agency (DVLA) DIAB1 diabetes medical questionnaire aligned with *Assessing fitness to drive: a guide for medical professionals* — extending the existing DVLA B1/M1/V1 suite.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `united-kingdom-driver-and-vehicle-licensing-agency-diab1-form`
- **Summary:** UK DVLA diabetes medical notification form assessing Group 1 (car/motorcycle) and Group 2 (bus/lorry) hypoglycaemia, monitoring, and complication standards.
- **PostgreSQL schema:** `united_kingdom_driver_and_vehicle_licensing_agency_diab1_form`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Evaluates licence group (Group 1 vs Group 2), hypoglycaemic therapy, severe hypoglycaemia episodes in past 12 months, hypoglycaemia awareness, pre-drive blood-glucose testing compliance, and visual/neuropathic complications. Bands: `meets-dvla-standards` (0–1, complete only), `notify-dvla-medical-review` (2–3), `must-not-drive-notify-dvla` (>=4). Impaired awareness, two or more awake severe episodes, or any severe episode in Group 2 means must not drive whatever the total. Glucose testing is scored only where DVLA requires it (insulin, or a sulphonylurea/glinide in Group 2).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | DVLA DIAB1 medical criteria | Driving licence entitlement, Diabetes treatment, Episodes of severe hypoglycaemia (requiring assistance of another person) in past 12 months, Impaired awareness of hypoglycaemia?, Adheres to blood-glucose testing <=2h before driving and every 2h while driving?... |
| 4 | Clinical notes | Clinical notes |

## References

- DVLA: Assessing fitness to drive — a guide for medical professionals (Diabetes mellitus chapter).
- DVLA Form DIAB1: Confidential medical information — Diabetes.
