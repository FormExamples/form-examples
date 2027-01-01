# PHQ-9 Patient Health Questionnaire (Depression Severity) — Living Domain Specification

## 1. Purpose

Standalone implementation of the PHQ-9 (Kroenke, Spitzer & Williams, J Gen Intern Med 2001; developed with Pfizer grant, explicitly free to reproduce, display, and distribute without permission).

## 2. Data Model

Stored in PostgreSQL schema `phq_9_depression_scale` with relational tables `patient`, `clinician`, `phq9_depression`, `phq9_depression_grade`, `phq9_depression_grade_rule`, and `phq9_depression_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 9 items (0–3 each, total 0–27): **Minimal (0–4)**, **Mild (5–9)**, **Moderate (10–14)**, **Moderately severe (15–19)**, **Severe (20–27)**; any Item 9 > 0 triggers a high-priority self-harm safety alert.

The minimal and mild bands are reassuring, so neither is given when item 9 is above 0, and mild is not given from a partial sum. Moderate and higher bands are given from a partial sum, which can only rise as more items are answered.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `self-harm-safety-alert`, `incomplete-assessment`, `other`.

## 5. References

- Kroenke K, Spitzer RL, Williams JBW. The PHQ-9: validity of a brief depression severity measure. J Gen Intern Med. 2001;16(9):606–613.
- NICE Guideline NG222: Depression in adults: treatment and management (2022).
