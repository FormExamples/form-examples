# WHO AUDIT — Alcohol Use Disorders Identification Test — Living Domain Specification

## 1. Purpose

Public-domain implementation of the full 10-item WHO AUDIT (Saunders et al., Addiction 1993; Babor et al., WHO 2001) — extending the existing 3-item AUDIT-C and CAGE instruments.

## 2. Data Model

Stored in PostgreSQL schema `audit_alcohol_use_disorders_identification_test` with relational tables `patient`, `clinician`, `who_audit_screen`, `who_audit_screen_grade`, `who_audit_screen_grade_rule`, and `who_audit_screen_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums Items 1–8 (0–4) and Items 9–10 (0, 2, 4) for total 0–40: **Low risk (0–7)**, **Increasing risk / hazardous (8–15)**, **Higher risk / harmful (16–19)**, **Possible dependence (20–40)**.

WHO AUDIT manual (Babor et al. 2001, Box 6 note): the next highest level of intervention is given to a patient who scores 2 or more on items 4–6 (summed), or 4 on item 9 or item 10, so the band is one level above the total-score band (rule `R-AUD-STEPUP`; the score is unchanged). The high-priority dependence flag is raised when the total is 20 or more, items 4–6 sum to 4 or more, or any of items 4–6 is answered weekly or daily (the manual: weekly or daily dependence symptoms imply the presence or incipience of dependence).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `withdrawal-safety-warning`, `incomplete-assessment`, `other`.

## 5. References

- Saunders JB et al. Development of the Alcohol Use Disorders Identification Test (AUDIT): WHO Collaborative Project on Early Detection of Persons with Harmful Alcohol Consumption. Addiction. 1993;88(6):791–804.
- Babor TF et al. AUDIT: The Alcohol Use Disorders Identification Test: Guidelines for Use in Primary Care (2nd ed.). World Health Organization, 2001.
