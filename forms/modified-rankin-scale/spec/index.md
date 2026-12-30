# Modified Rankin Scale (mRS) for Neurologic Disability — Living Domain Specification

## 1. Purpose

Public-domain implementation of the Modified Rankin Scale (van Swieten et al., Stroke 1988) — pairing directly with Stroke Assessment (NIHSS), ROSIER, and ABCD2.

## 2. Data Model

Stored in PostgreSQL schema `modified_rankin_scale` with relational tables `patient`, `clinician`, `modified_rankin`, `modified_rankin_grade`, `modified_rankin_grade_rule`, and `modified_rankin_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Assigns grade **0–6**: **Functional independence (0–2)**, **Moderate disability (3)**, **Moderately severe / severe dependency (4–5)**, **Deceased (6)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `functional-dependency`, `incomplete-assessment`, `other`.

## 5. References

- van Swieten JC et al. Interobserver agreement for the assessment of handicap in stroke patients. Stroke. 1988;19(5):604–607.
- Banks JL, Marotta CA. Outcomes validity and reliability of the modified Rankin scale: implications for stroke clinical trials. Stroke. 2007;38(3):1091–1096.
