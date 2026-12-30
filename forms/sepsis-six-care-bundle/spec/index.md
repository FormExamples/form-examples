# Sepsis Six 1-Hour Care Bundle — Living Domain Specification

## 1. Purpose

Bedside clinical safety checklist for the UK Sepsis Trust / NICE NG51 Sepsis Six 1-hour care bundle — the action-bundle companion to NEWS2, qSOFA, and SOFA.

## 2. Data Model

Stored in PostgreSQL schema `sepsis_six_care_bundle` with relational tables `patient`, `clinician`, `sepsis_six_bundle`, `sepsis_six_bundle_grade`, `sepsis_six_bundle_grade_rule`, and `sepsis_six_bundle_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Tracks completion of all six 1-hour elements (score 0–6; complete checklist required): **Bundle complete (6/6)**, **Bundle incomplete — urgent (4–5/6)**, **Critical bundle breach (<4/6)**, with red flags for overdue IV antibiotics, unmeasured lactate, or pending O₂/fluid resuscitation.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `antibiotics-overdue`, `lactate-missing`, `septic-shock-escalation`, `incomplete-assessment`, `other`.

## 5. References

- UK Sepsis Trust: Clinical Toolkits (Sepsis Six 1-Hour Bundle).
- NICE Guideline NG51: Suspected sepsis: recognition, diagnosis and early management (updated 2024).
- Surviving Sepsis Campaign International Guidelines (2021).
