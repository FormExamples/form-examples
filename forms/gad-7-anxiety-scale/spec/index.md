# GAD-7 Generalized Anxiety Disorder Scale — Living Domain Specification

## 1. Purpose

Standalone implementation of the GAD-7 (Spitzer, Kroenke, Williams & Löwe, Arch Intern Med 2006; developed with Pfizer grant, explicitly free to reproduce without permission).

## 2. Data Model

Stored in PostgreSQL schema `gad_7_anxiety_scale` with relational tables `patient`, `clinician`, `gad7_anxiety`, `gad7_anxiety_grade`, `gad7_anxiety_grade_rule`, and `gad7_anxiety_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 7 items (0–3 each, total 0–21): **Minimal (0–4)**, **Mild (5–9)**, **Moderate (10–14)**, **Severe (15–21)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `clinical-threshold-met`, `incomplete-assessment`, `other`.

## 5. References

- Spitzer RL, Kroenke K, Williams JBW, Löwe B. A brief measure for assessing generalized anxiety disorder: the GAD-7. Arch Intern Med. 2006;166(10):1092–1097.
- NICE Guideline CG113: Generalized anxiety disorder and panic disorder in adults (2011 / updated 2020).
