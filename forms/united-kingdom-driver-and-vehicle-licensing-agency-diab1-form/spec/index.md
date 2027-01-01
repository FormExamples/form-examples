# UK DVLA DIAB1 Form — Diabetes Medical Fitness to Drive — Living Domain Specification

## 1. Purpose

Structured UK Driver and Vehicle Licensing Agency (DVLA) DIAB1 diabetes medical questionnaire aligned with *Assessing fitness to drive: a guide for medical professionals* — extending the existing DVLA B1/M1/V1 suite.

## 2. Data Model

Stored in PostgreSQL schema `united_kingdom_driver_and_vehicle_licensing_agency_diab1_form` with relational tables `patient`, `clinician`, `uk_dvla_diab1`, `uk_dvla_diab1_grade`, `uk_dvla_diab1_grade_rule`, and `uk_dvla_diab1_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Evaluates licence group (Group 1 vs Group 2), hypoglycaemic therapy, severe hypoglycaemia episodes in past 12 months, hypoglycaemia awareness, pre-drive blood-glucose testing compliance, and visual/neuropathic complications. Bands: `meets-dvla-standards` (0–1, complete only), `notify-dvla-medical-review` (2–3), `must-not-drive-notify-dvla` (>=4).

Per DVLA, *Diabetes mellitus: assessing fitness to drive* (updated 7 November 2025):

- `must-not-drive-notify-dvla` applies whatever the total for impaired awareness, two or more awake severe episodes, or, in Group 2, any severe episode.
- Non-compliant glucose testing scores only where testing is required: insulin (either group), or a sulphonylurea/glinide in Group 2. It is advisory for Group 1 on a sulphonylurea/glinide (a `low` `other` flag) and not required for diet or metformin.
- The form's single "diet / non-hypoglycaemic agents" option cannot tell diet from metformin, so the recommended action states that Group 2 drivers on any diabetes medication must notify.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `statutory-driving-bar`, `group-2-strict-rule`, `incomplete-assessment`, `other`.

## 5. References

- DVLA: Assessing fitness to drive — a guide for medical professionals (Diabetes mellitus chapter).
- DVLA Form DIAB1: Confidential medical information — Diabetes.
