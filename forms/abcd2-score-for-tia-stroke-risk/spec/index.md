# ABCD2 Score for TIA Stroke Risk — Living Domain Specification

## 1. Purpose

Published ABCD2 clinical prediction score (Johnston et al., Lancet 2007) estimating 2-day, 7-day, and 90-day stroke risk after TIA, accompanied by the NICE NG128 safety caveat that all suspected TIAs warrant urgent specialist review.

## 2. Data Model

Stored in PostgreSQL schema `abcd2_score_for_tia_stroke_risk` with relational tables `patient`, `clinician`, `abcd2_score`, `abcd2_score_grade`, `abcd2_score_grade_rule`, and `abcd2_score_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Scores Age >=60 (+1), BP >=140/90 (+1), Clinical features (unilateral weakness +2, speech disturbance without weakness +1), Duration (>=60 min +2, 10–59 min +1), and Diabetes (+1) for a total of 0–7. **Low (0–3)**, **Moderate (4–5)**, **High (6–7)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `tia-urgent-referral`, `focal-motor-deficit`, `incomplete-assessment`, `other`.

## 5. References

- Johnston SC et al. Validation and refinement of scores to predict very early stroke risk after transient ischaemic attack. Lancet. 2007;369(9558):283–292.
- NICE Guideline NG128: Stroke and transient ischaemic attack in over 16s: diagnosis and initial management.
