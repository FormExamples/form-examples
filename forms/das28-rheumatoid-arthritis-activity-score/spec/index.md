# DAS28-ESR Rheumatoid Arthritis Disease Activity Score — Living Domain Specification

## 1. Purpose

Public-domain implementation of the DAS28-ESR formula (Prevoo et al., Arthritis Rheum 1995; EULAR/NICE NG100 treat-to-target guidelines) — companion to Rheumatology Assessment.

## 2. Data Model

Stored in PostgreSQL schema `das28_rheumatoid_arthritis_activity_score` with relational tables `patient`, `clinician`, `das28_ra_score`, `das28_ra_score_grade`, `das28_ra_score_grade_rule`, and `das28_ra_score_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `DAS28-ESR = 0.56*sqrt(TJC28) + 0.28*sqrt(SJC28) + 0.70*ln(ESR) + 0.014*GH`: **Remission (<2.6)**, **Low (2.6–3.2)**, **Moderate (>3.2–5.1)**, **High (>5.1)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `biologic-escalation-threshold`, `incomplete-assessment`, `other`.

## 5. References

- Prevoo ML et al. Modified disease activity scores that include twenty-eight-joint counts. Development and validation in a prospective longitudinal study of patients with rheumatoid arthritis. Arthritis Rheum. 1995;38(1):44–48.
- NICE Guideline NG100: Rheumatoid arthritis in adults: management (2018 / updated 2020).
