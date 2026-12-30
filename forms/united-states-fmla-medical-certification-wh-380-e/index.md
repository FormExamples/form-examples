# United States FMLA Medical Certification (Form WH-380-E)

Structured US Family and Medical Leave Act (FMLA) Certification of Health Care Provider for Employee's Serious Health Condition (DOL Form WH-380-E) — the US counterpart to the UK Statement of Fitness for Work (Med 3).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `united-states-fmla-medical-certification-wh-380-e`
- **Summary:** US Department of Labor WH-380-E medical certification for an employee's own serious health condition with 29 CFR 825.113–115 and GINA safeguards.
- **PostgreSQL schema:** `united_states_fmla_medical_certification_wh_380_e`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Evaluates the five statutory serious-health-condition categories (29 CFR 825.114–115), inability to perform essential job functions, leave schedule (continuous/intermittent/reduced), provider signature, and GINA non-disclosure compliance.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Serious health condition categories (29 CFR 825.114–115) | Inpatient care (overnight stay in hospital, hospice, or residential medical care)?, Incapacity >3 consecutive full calendar days plus continuing treatment?, Pregnancy or prenatal care?, Chronic condition (>=2 visits/year, periodic incapacity)?, Permanent/long-term condition or multiple restorative treatments? |
| 4 | Work capacity, leave schedule & GINA attestation | Is the employee unable to perform one or more essential job functions?, Leave schedule required, Confirmed no genetic information / family medical history disclosed (GINA)?, Healthcare provider certification signed and dated? |
| 5 | Clinical notes | Clinical notes |

## References

- U.S. Department of Labor, Wage and Hour Division: Form WH-380-E (Certification of Health Care Provider for Employee's Serious Health Condition under the FMLA).
- 29 CFR Part 825 (The Family and Medical Leave Act of 1993) & 29 CFR 1635.8 (GINA safe-harbor notice).
