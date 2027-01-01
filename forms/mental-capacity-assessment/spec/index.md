# Mental Capacity Assessment (MCA 2005) — Living Domain Specification

## 1. Purpose

Structured Mental Capacity Act 2005 (England and Wales) decision-specific assessment recording practicable support steps, the four-part functional test (understand, retain, use/weigh, communicate), diagnostic impairment, causative nexus, and best-interests safeguards.

## 2. Data Model

Stored in PostgreSQL schema `mental_capacity_assessment` with relational tables `patient`, `clinician`, `mental_capacity_assessment`, `mental_capacity_assessment_grade`, `mental_capacity_assessment_grade_rule`, and `mental_capacity_assessment_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Applies the statutory MCA 2005 test (including the *PC v City of York* causative nexus): lacks capacity only when (a) practicable support steps were taken, (b) at least one of the four functional abilities is impaired, (c) an impairment/disturbance of mind or brain is present, and (d) the impairment causes the functional inability. Score equals the count of impaired functional abilities (0–4).

A failed functional test with no impairment, or no causal link to one, gives no band: it is not lack of capacity under the Mental Capacity Act 2005, nor an informed choice, and it is flagged.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `support-principle-breach`, `best-interests-required`, `lpa-or-adrt-present`, `imca-referral-required`, `incomplete-assessment`, `other`.

## 5. References

- Mental Capacity Act 2005 (c. 9), sections 1–4.
- NICE Guideline NG108: Decision-making and mental capacity.
- Mental Capacity Act 2005 Code of Practice.
