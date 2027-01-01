# UK Deprivation of Liberty Safeguards (DoLS Form 1) Request — Living Domain Specification

## 1. Purpose

Public-domain UK statutory form modeled on ADASS DoLS Form 1 (Mental Capacity Act 2005 Schedule A1 & the UK Supreme Court judgment of 2 June 2026 (UKSC 2025/0042)) — direct companion to Mental Capacity Assessment.

## 2. Data Model

Stored in PostgreSQL schema `united_kingdom_deprivation_of_liberty_safeguards_request` with relational tables `patient`, `clinician`, `uk_dols_request`, `uk_dols_request_grade`, `uk_dols_request_grade_rule`, and `uk_dols_request_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Weighs MCA capacity, supervision and control, and freedom to leave, with urgency (score 0–8). Since the UK Supreme Court judgment of 2 June 2026 (UKSC 2025/0042) there is no "acid test": no single factor decides, so the form only prompts an assessment. **Consider Standard DoLS Form 1** when the person lacks capacity, is under continuous supervision and control and is not free to leave; **consider Urgent 7-day + Standard DoLS** when that is also already occurring; otherwise **DoLS not triggered**. The stored band codes keep their earlier names (`standard-dols-request-required`, `urgent-and-standard-dols-required`).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `seven-day-statutory-clock`, `unlawful-restriction-warning`, `incomplete-assessment`, `other`.

## 5. References

- Mental Capacity Act 2005, Schedule A1 (England & Wales) — Deprivation of Liberty Safeguards.
- UK Supreme Court judgment of 2 June 2026, UKSC 2025/0042 (departs from [2014] UKSC 19); DHSC guidance on GOV.UK, "UK Supreme Court 2026 judgment on what constitutes a deprivation of liberty"; ADASS DoLS Standard Form 1.
