# UK Deprivation of Liberty Safeguards (DoLS Form 1) Request

Public-domain UK statutory form modeled on ADASS DoLS Form 1 (Mental Capacity Act 2005 Schedule A1 & the UK Supreme Court judgment of 2 June 2026 (UKSC 2025/0042)) — direct companion to Mental Capacity Assessment.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `united-kingdom-deprivation-of-liberty-safeguards-request`
- **Summary:** England & Wales Mental Capacity Act 2005 (Schedule A1) deprivation of liberty screen and Urgent (7-day) / Standard DoLS Authorization request.
- **PostgreSQL schema:** `united_kingdom_deprivation_of_liberty_safeguards_request`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Weighs MCA capacity, supervision and control, and freedom to leave, with urgency (score 0–8). Since the UK Supreme Court judgment of 2 June 2026 (UKSC 2025/0042) there is no "acid test": no single factor decides, so the form only prompts an assessment. **Consider Standard DoLS Form 1** when the person lacks capacity, is under continuous supervision and control and is not free to leave; **consider Urgent 7-day + Standard DoLS** when that is also already occurring; otherwise **DoLS not triggered**. The stored band codes keep their earlier names (`standard-dols-request-required`, `urgent-and-standard-dols-required`).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Restrictions & DoLS urgency | Adult (>= 18) assessed as lacking capacity to consent to care/accommodation arrangements (MCA 2005), Subject to continuous supervision and control, Not free to leave (would be prevented if attempting to leave), Deprivation of liberty is already occurring or imminent (requires 7-day Urgent Authorization) |
| 4 | Clinical notes | Clinical notes |

## References

- Mental Capacity Act 2005, Schedule A1 (England & Wales) — Deprivation of Liberty Safeguards.
- UK Supreme Court judgment of 2 June 2026, UKSC 2025/0042 (departs from [2014] UKSC 19); DHSC guidance on GOV.UK, "UK Supreme Court 2026 judgment on what constitutes a deprivation of liberty"; ADASS DoLS Standard Form 1.
