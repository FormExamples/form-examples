# WHO Adult ADHD Self-Report Scale (ASRS v1.1) — Living Domain Specification

## 1. Purpose

Public-domain implementation of the WHO Adult ADHD Self-Report Scale v1.1 (Kessler et al., Psychol Med 2005) applying the exact Part A shaded-box cutoffs (Q1–Q3 >= Sometimes; Q4–Q6 >= Often).

## 2. Data Model

Stored in PostgreSQL schema `asrs_v1_1_adult_adhd_screener` with relational tables `patient`, `clinician`, `who_asrs_adhd`, `who_asrs_adhd_grade`, `who_asrs_adhd_grade_rule`, and `who_asrs_adhd_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Applies exact WHO Part A shaded thresholds (Q1–Q3: Sometimes/Often/Very Often = +1; Q4–Q6: Often/Very Often = +1; total 0–6): **Unlikely (0–1)**, **Borderline (2–3)**, **Highly consistent with adult ADHD (4–6)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `specialist-adhd-referral`, `incomplete-assessment`, `other`.

## 5. References

- Kessler RC et al. The World Health Organization Adult ADHD Self-Report Scale (ASRS): a short screening scale for use in the general population. Psychol Med. 2005;35(2):245–256.
- NICE Guideline NG87: Attention deficit hyperactivity disorder: diagnosis and management (2018 / updated 2019).
