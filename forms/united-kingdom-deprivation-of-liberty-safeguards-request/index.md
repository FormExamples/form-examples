# UK Deprivation of Liberty Safeguards (DoLS Form 1) Request

Public-domain UK statutory form modeled on ADASS DoLS Form 1 (Mental Capacity Act 2005 Schedule A1 & Cheshire West [2014] UKSC 19) — direct companion to Mental Capacity Assessment.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `united-kingdom-deprivation-of-liberty-safeguards-request`
- **Summary:** England & Wales Mental Capacity Act 2005 (Schedule A1) Cheshire West acid-test screen and Urgent (7-day) / Standard DoLS Authorization request.
- **PostgreSQL schema:** `united_kingdom_deprivation_of_liberty_safeguards_request`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Evaluates MCA capacity plus both limbs of the Cheshire West acid test and urgency (0–8): **DoLS not triggered (0–5)**, **Standard DoLS Form 1 required (6)**, **Urgent 7-day + Standard DoLS required (8)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Cheshire West acid test & DoLS urgency | Adult (>= 18) assessed as lacking capacity to consent to care/accommodation arrangements (MCA 2005), Cheshire West Acid Test Part 1 — Subject to continuous supervision and control, Cheshire West Acid Test Part 2 — Not free to leave (would be prevented if attempting to leave), Deprivation of liberty is already occurring or imminent (requires 7-day Urgent Authorization) |
| 4 | Clinical notes | Clinical notes |

## References

- Mental Capacity Act 2005, Schedule A1 (England & Wales) — Deprivation of Liberty Safeguards.
- P v Cheshire West and Chester Council [2014] UKSC 19 (Acid Test) & ADASS DoLS Standard Form 1.
