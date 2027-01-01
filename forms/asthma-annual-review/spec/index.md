# Asthma Annual Review — Living Domain Specification

## 1. Purpose

A UK NHS primary-care Asthma Annual Review aligned with BTS/NICE/SIGN NG245 (2024) and QOF asthma indicators — completing the primary-care chronic disease annual review suite.

## 2. Data Model

Stored in PostgreSQL schema `asthma_annual_review` with relational tables `patient`, `clinician`, `asthma_annual_review`, `asthma_annual_review_grade`, `asthma_annual_review_grade_rule`, and `asthma_annual_review_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Scores symptom control via the Royal College of Physicians Three Questions (0–3), SABA overuse (+2), oral steroid courses (+1 or +3), recent ED/hospital admission (+3), and care-process gaps (inhaler technique +1, missing PAAP +1). Bands: `well-controlled` (0–1, complete only), `partially-controlled` (2–4), `high-risk-uncontrolled` (>=5).

Following NICE NG245, a course of oral corticosteroids, an emergency attendance or an admission is `high-risk-uncontrolled` whatever the total, and any "yes" to the three RCP questions is at least `partially-controlled`; `well-controlled` needs none of these.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `saba-overuse`, `frequent-exacerbations`, `missing-action-plan`, `incomplete-assessment`, `other`.

## 5. References

- BTS / NICE / SIGN Guideline NG245: Asthma: diagnosis, monitoring and chronic asthma management (2024).
- Royal College of Physicians: Why Asthma Still Kills (NRAD) & RCP Three Questions.
