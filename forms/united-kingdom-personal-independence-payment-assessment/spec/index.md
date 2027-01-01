# United Kingdom Personal Independence Payment (PIP2) Assessment — Living Domain Specification

## 1. Purpose

Structured implementation of the UK Personal Independence Payment (PIP2 — *How your disability affects you*) functional descriptor framework under the Social Security (Personal Independence Payment) Regulations 2013.

## 2. Data Model

Stored in PostgreSQL schema `united_kingdom_personal_independence_payment_assessment` with relational tables `patient`, `clinician`, `uk_pip_assessment`, `uk_pip_assessment_grade`, `uk_pip_assessment_grade_rule`, and `uk_pip_assessment_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Independently totals **10 Daily Living activities** and **2 Mobility activities** against the statutory UK PIP thresholds (assessed reliably, safely, repeatedly, and in a reasonable time for >50% of days): **Standard rate (8–11 points)**, **Enhanced rate (>=12 points)** per component.

Each activity offers the descriptor points of SI 2013/377 Schedule 1 (for example 0, 2, 4, 6 and 10 for taking nutrition). A Blue Badge is automatic only from the moving-around or planning-journeys descriptors, not from the enhanced mobility rate as such. The database still accepts 8 for taking nutrition and budgeting decisions, which earlier versions offered and saved rows may hold; the form no longer offers it.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `enhanced-mobility-passport`, `enhanced-daily-living`, `incomplete-assessment`, `other`.

## 5. References

- The Social Security (Personal Independence Payment) Regulations 2013 (SI 2013/377), Schedule 1.
- Department for Work and Pensions (DWP): PIP Assessment Guide (Parts 1 & 2).
