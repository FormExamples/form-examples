# Warfarin Time in Therapeutic Range (TTR %) & INR Safety Calculator

Public-domain anticoagulation clinic quality calculator aligned with NICE Guideline NG196 (TTR <65%) and British Society for Haematology (BSH) over-anticoagulation guidance.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `warfarin-time-in-therapeutic-range-calculator`
- **Summary:** Evaluates 6-month warfarin anticoagulation quality (NICE NG196 <65% DOAC-switch criterion) alongside acute supratherapeutic INR (>= 5.0) reversal alerts.
- **PostgreSQL schema:** `warfarin_time_in_therapeutic_range_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `TTR (%) = (Tests in Range / Total Tests) × 100`: **Adequate control (>=65%, INR <5.0)**, **Poor control (<65% — DOAC review)**, **Critical supratherapeutic INR (>=5.0)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | 6-month INR history & latest INR | Total INR tests over past 6 months, Number of INR tests within target range, Most recent INR result |
| 4 | Clinical notes | Clinical notes |

## References

- NICE Guideline NG196: Atrial fibrillation: diagnosis and management (2021; TTR <65% reassessment criteria).
- Keeling D et al. Guidelines on oral anticoagulation with warfarin — fourth edition (BSH). Br J Haematol. 2011;154(3):311–324.
