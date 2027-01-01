# UK Blue Badge Mobility & Hidden-Disability Assessment — Living Domain Specification

## 1. Purpose

Public-domain UK statutory accessibility assessment aligned with Department for Transport Blue Badge Local Authority Guidance (England) — pairing with UK PIP Assessment and Mobility Assessment.

## 2. Data Model

Stored in PostgreSQL schema `united_kingdom_blue_badge_mobility_assessment` with relational tables `patient`, `clinician`, `uk_blue_badge`, `uk_blue_badge_grade`, `uk_blue_badge_grade_rule`, and `uk_blue_badge_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Evaluates automatic statutory entitlement, substantial physical walking difficulty, non-visible (hidden) disability journey risk, and >=3-year enduring duration (0–17): **Eligible (>=6)**, **Expert IMA needed (3–5)**, **Does not meet criteria (0–2)**.

Automatic eligibility (reg. 4(2) of the 2000 Regulations; GOV.UK "Who can get a Blue Badge?") is: higher rate DLA mobility; PIP 8 or more points for "moving around"; PIP 10 points specifically under descriptor E of "planning and following journeys" (no other score there, including 12, is automatic); registered severely sight impaired; War Pensioners' Mobility Supplement; or AFCS tariff 1–8 with a certified permanent walking disability.

Every other route requires an enduring and substantial disability. When automatic eligibility is not "yes" and the condition is reported as not enduring, the result is never **Eligible**: a score of 3 or more is capped at **Expert IMA needed**, with an `other` flag (medium). The form does not capture the SR1 (life-limiting illness) route; the flag says to check it.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `hidden-disability-evidence`, `incomplete-assessment`, `other`.

## 5. References

- UK Department for Transport: Blue Badge scheme local authority guidance (England), updated 2024.
- Disabled Persons (Badges for Motor Vehicles) (England) Regulations 2000 (as amended 2019 for hidden disabilities).
