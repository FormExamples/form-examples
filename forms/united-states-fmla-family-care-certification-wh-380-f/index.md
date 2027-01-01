# US FMLA Medical Certification — Family Member (Form WH-380-F)

Public-domain US federal statutory healthcare form modeled on DOL Form WH-380-F (29 CFR Part 825) — direct statutory sibling to WH-380-E (employee's own serious health condition).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `united-states-fmla-family-care-certification-wh-380-f`
- **Summary:** US Department of Labor Form WH-380-F health-care provider certification for an employee caring for a spouse, child, or parent with a serious health condition.
- **PostgreSQL schema:** `united_states_fmla_family_care_certification_wh_380_f`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Verifies qualifying family relationship, 29 CFR 825.113 serious health condition, employee care need, and leave schedule (0–6): **Certified (6)**, **Clarification needed** (all criteria met but no leave needed), **Does not meet criteria** (family relationship, serious health condition or care need answered "no").

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | WH-380-F provider certification criteria | Patient is employee's spouse, son/daughter, or parent?, Patient has a qualifying Serious Health Condition (29 CFR 825.113)?, Patient requires care/assistance/transport from employee?, Certified care leave schedule |
| 4 | Clinical notes | Clinical notes |

## References

- U.S. Department of Labor, Wage and Hour Division: Form WH-380-F — Certification of Health Care Provider for Family Member's Serious Health Condition (OMB 1235-0003).
- 29 CFR Part 825 — The Family and Medical Leave Act of 1993.
