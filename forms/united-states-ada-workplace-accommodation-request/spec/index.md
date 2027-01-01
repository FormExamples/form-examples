# United States ADA Workplace Accommodation Request — Living Domain Specification

## 1. Purpose

Structured US ADA Title I (42 U.S.C. § 12112 / 29 CFR Part 1630) workplace reasonable accommodation request and interactive-process tracker — the US counterpart to the UK Neurodiversity Adjustment Request.

## 2. Data Model

Stored in PostgreSQL schema `united_states_ada_workplace_accommodation_request` with relational tables `patient`, `clinician`, `us_ada_accommodation`, `us_ada_accommodation_grade`, `us_ada_accommodation_grade_rule`, and `us_ada_accommodation_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Tracks functional-limitation clarity, accommodation proposal, good-faith interactive dialogue, undue-hardship assertions, and 42 U.S.C. 12112(d)(3) medical-file separation.

Bands, first match: undue hardship asserted → `legal-alternative-review`; dialogue not held → `interactive-process-pending`; complete and the limitation affects neither essential job functions nor equal benefits of employment → `interactive-process-pending`; complete → `ready-to-implement`. A reasonable accommodation is defined by its link to the application process, essential functions or equal benefits (29 CFR 1630.2(o)(1)), so an answer of "no" is never `ready-to-implement`; it raises a `medium` `interactive-process-required` flag and does not refuse the request.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `undue-hardship-review`, `medical-confidentiality-risk`, `interactive-process-required`, `incomplete-assessment`, `other`.

## 5. References

- Americans with Disabilities Act of 1990 (42 U.S.C. § 12101 et seq.) & ADAAA 2008.
- EEOC Enforcement Guidance on Reasonable Accommodation and Undue Hardship under the ADA (29 CFR Part 1630).
