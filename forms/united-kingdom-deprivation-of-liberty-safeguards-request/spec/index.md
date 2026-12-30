# UK Deprivation of Liberty Safeguards (DoLS Form 1) Request — Living Domain Specification

## 1. Purpose

Public-domain UK statutory form modeled on ADASS DoLS Form 1 (Mental Capacity Act 2005 Schedule A1 & Cheshire West [2014] UKSC 19) — direct companion to Mental Capacity Assessment.

## 2. Data Model

Stored in PostgreSQL schema `united_kingdom_deprivation_of_liberty_safeguards_request` with relational tables `patient`, `clinician`, `uk_dols_request`, `uk_dols_request_grade`, `uk_dols_request_grade_rule`, and `uk_dols_request_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Evaluates MCA capacity plus both limbs of the Cheshire West acid test and urgency (0–8): **DoLS not triggered (0–5)**, **Standard DoLS Form 1 required (6)**, **Urgent 7-day + Standard DoLS required (8)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `seven-day-statutory-clock`, `unlawful-restriction-warning`, `incomplete-assessment`, `other`.

## 5. References

- Mental Capacity Act 2005, Schedule A1 (England & Wales) — Deprivation of Liberty Safeguards.
- P v Cheshire West and Chester Council [2014] UKSC 19 (Acid Test) & ADASS DoLS Standard Form 1.
