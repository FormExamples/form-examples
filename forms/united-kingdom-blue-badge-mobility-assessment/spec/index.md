# UK Blue Badge Mobility & Hidden-Disability Assessment — Living Domain Specification

## 1. Purpose

Public-domain UK statutory accessibility assessment aligned with Department for Transport Blue Badge Local Authority Guidance (England) — pairing with UK PIP Assessment and Mobility Assessment.

## 2. Data Model

Stored in PostgreSQL schema `united_kingdom_blue_badge_mobility_assessment` with relational tables `patient`, `clinician`, `uk_blue_badge`, `uk_blue_badge_grade`, `uk_blue_badge_grade_rule`, and `uk_blue_badge_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Evaluates automatic statutory entitlement, substantial physical walking difficulty, non-visible (hidden) disability journey risk, and >=3-year enduring duration (0–17): **Eligible (>=6)**, **Expert IMA needed (3–5)**, **Does not meet criteria (0–2)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `hidden-disability-evidence`, `incomplete-assessment`, `other`.

## 5. References

- UK Department for Transport: Blue Badge scheme local authority guidance (England), updated 2024.
- Disabled Persons (Badges for Motor Vehicles) (England) Regulations 2000 (as amended 2019 for hidden disabilities).
