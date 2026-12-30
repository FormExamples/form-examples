# United Kingdom Personal Independence Payment (PIP2) Assessment

Structured implementation of the UK Personal Independence Payment (PIP2 — *How your disability affects you*) functional descriptor framework under the Social Security (Personal Independence Payment) Regulations 2013.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `united-kingdom-personal-independence-payment-assessment`
- **Summary:** Statutory 12-activity UK PIP descriptor scoring engine: 10 Daily Living + 2 Mobility activities (Standard >=8 pts, Enhanced >=12 pts per component).
- **PostgreSQL schema:** `united_kingdom_personal_independence_payment_assessment`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Independently totals **10 Daily Living activities** and **2 Mobility activities** against the statutory UK PIP thresholds (assessed reliably, safely, repeatedly, and in a reasonable time for >50% of days): **Standard rate (8–11 points)**, **Enhanced rate (>=12 points)** per component.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Daily Living activities (1–10) | 1. Preparing food, 2. Taking nutrition, 3. Managing therapy or monitoring a health condition, 4. Washing and bathing, 5. Managing toilet needs or incontinence... |
| 4 | Mobility activities (11–12) | 11. Planning and following journeys, 12. Moving around |
| 5 | Clinical notes | Clinical notes |

## References

- The Social Security (Personal Independence Payment) Regulations 2013 (SI 2013/377), Schedule 1.
- Department for Work and Pensions (DWP): PIP Assessment Guide (Parts 1 & 2).
