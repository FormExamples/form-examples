# UK DVLA D4 Form — Group 2 (Lorry/Bus) Medical Examination — Living Domain Specification

## 1. Purpose

Structured UK Driver and Vehicle Licensing Agency (DVLA) Form D4 Medical Examination Report for Group 2 (bus and lorry) vocational licence applications and renewals.

## 2. Data Model

Stored in PostgreSQL schema `united_kingdom_driver_and_vehicle_licensing_agency_d4_form` with relational tables `patient`, `clinician`, `uk_dvla_d4`, `uk_dvla_d4_grade`, `uk_dvla_d4_grade_rule`, and `uk_dvla_d4_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Evaluates the six core DVLA D4 examination sections (vision, neurology, cardiovascular/BP <180/100, sleep apnoea/sleepiness, psychiatric/substance, musculoskeletal). Any major section failure (>=3) triggers `refer-dvla-do-not-drive-group2`; clean completion yields `meets-group2-d4-standards`.

Diabetes is asked (`diabetesStatus`), following the GOV.UK Group 2 standard: treated diabetes scores 1 (notify DVLA); severe hypoglycaemia in 12 months, reduced awareness or a disqualifying complication scores 3.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `group2-standard-not-met`, `excessive-sleepiness-bar`, `incomplete-assessment`, `other`.

## 5. References

- DVLA Form D4: Medical examination report for a Group 2 (bus or lorry) licence.
- DVLA: Assessing fitness to drive — a guide for medical professionals (Group 2 standards).
