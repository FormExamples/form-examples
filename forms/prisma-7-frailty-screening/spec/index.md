# PRISMA-7 Frailty Screening Tool — Living Domain Specification

## 1. Purpose

Public-domain implementation of the PRISMA-7 Frailty Questionnaire (Raîche et al., Arch Gerontol Geriatr 2008; recommended by NICE NG56 and BGS Fit for Frailty).

## 2. Data Model

Stored in PostgreSQL schema `prisma_7_frailty_screening` with relational tables `patient`, `clinician`, `prisma7_frailty`, `prisma7_frailty_grade`, `prisma7_frailty_grade_rule`, and `prisma7_frailty_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 7 frailty indicators (0–7; Item 6 reverse-scored for absence of close support): **Negative (0–2)**, **Positive frailty screen (3–4)**, **High frailty / urgent CGA (5–7)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `cga-referral-indicated`, `social-isolation-risk`, `incomplete-assessment`, `other`.

## 5. References

- Raîche M, Hébert R, Dubois MF. PRISMA-7: a case-finding tool to identify older adults with moderate to severe disabilities. Arch Gerontol Geriatr. 2008;47(1):9–18.
- NICE Guideline NG56: Multimorbidity: clinical assessment and management (2016) & British Geriatrics Society Fit for Frailty.
