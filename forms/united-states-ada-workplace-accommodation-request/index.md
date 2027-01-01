# United States ADA Workplace Accommodation Request

Structured US ADA Title I (42 U.S.C. § 12112 / 29 CFR Part 1630) workplace reasonable accommodation request and interactive-process tracker — the US counterpart to the UK Neurodiversity Adjustment Request.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `united-states-ada-workplace-accommodation-request`
- **Summary:** Americans with Disabilities Act (Title I) interactive process and reasonable accommodation form with EEOC undue-hardship and medical-confidentiality guards.
- **PostgreSQL schema:** `united_states_ada_workplace_accommodation_request`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Tracks functional-limitation clarity, accommodation proposal, good-faith interactive dialogue, undue-hardship assertions, and 42 U.S.C. 12112(d)(3) medical-file separation. A limitation reported as affecting neither essential job functions nor equal benefits is never "Ready to Implement".

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Accommodation request | Work-related functional limitation(s) (diagnosis not required), Requested reasonable accommodation(s), Does the limitation affect performing essential job functions or equal benefits of employment? |
| 4 | Interactive process & compliance | Interactive process dialogue held with employee?, Is employer asserting undue hardship?, Medical documentation stored separately from personnel file (42 U.S.C. 12112(d)(3))? |
| 5 | Clinical notes | Clinical notes |

## References

- Americans with Disabilities Act of 1990 (42 U.S.C. § 12101 et seq.) & ADAAA 2008.
- EEOC Enforcement Guidance on Reasonable Accommodation and Undue Hardship under the ADA (29 CFR Part 1630).
