# Geriatric Depression Scale — Short Form (GDS-15) — Living Domain Specification

## 1. Purpose

Public-domain implementation of the 15-item Geriatric Depression Scale (Yesavage & Sheikh, Clin Gerontol 1986) — pairing with Barthel Index, Lawton IADL, 4AT, and Gerontology Assessment.

## 2. Data Model

Stored in PostgreSQL schema `geriatric_depression_scale_15` with relational tables `patient`, `clinician`, `gds15_depression`, `gds15_depression_grade`, `gds15_depression_grade_rule`, and `gds15_depression_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Scores 15 yes/no items (Items 1, 5, 7, 11, 13 score +1 for **No**; remaining 10 items score +1 for **Yes**; total 0–15): **Normal (0–4)**, **Mild (5–8)**, **Moderate (9–11)**, **Severe (12–15)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `hopelessness-worthlessness`, `incomplete-assessment`, `other`.

## 5. References

- Sheikh JI, Yesavage JA. Geriatric Depression Scale (GDS): recent evidence and development of a shorter version. Clin Gerontol. 1986;5(1-2):165–173.
- Yesavage JA et al. Development and validation of a geriatric depression screening scale: a preliminary report. J Psychiatr Res. 1982;17(1):37–49.
