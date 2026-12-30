# Clinical Opiate Withdrawal Scale (COWS) — Living Domain Specification

## 1. Purpose

Public-domain implementation of the Clinical Opiate Withdrawal Scale (COWS; Wesson & Ling, J Psychoactive Drugs 2003) quantifying resting pulse, sweating, restlessness, pupil size, aches, rhinorrhoea, GI upset, tremor, yawning, anxiety, and piloerection.

## 2. Data Model

Stored in PostgreSQL schema `clinical_opiate_withdrawal_scale` with relational tables `patient`, `clinician`, `cows_withdrawal_scale`, `cows_withdrawal_scale_grade`, `cows_withdrawal_scale_grade_rule`, and `cows_withdrawal_scale_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 11 clinician-observed items (total 0–48): **No active withdrawal (0–4, complete only)**, **Mild (5–12)**, **Moderate (13–24)**, **Moderately severe (25–36)**, **Severe (>36)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `severe-opioid-withdrawal`, `buprenorphine-window`, `incomplete-assessment`, `other`.

## 5. References

- Wesson DR, Ling W. The Clinical Opiate Withdrawal Scale (COWS). J Psychoactive Drugs. 2003;35(2):253–259.
- NICE Clinical Guideline CG52: Drug misuse in over 16s: opioid detoxification.
