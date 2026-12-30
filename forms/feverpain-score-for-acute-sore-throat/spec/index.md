# FeverPAIN Score for Acute Sore Throat — Living Domain Specification

## 1. Purpose

Public-domain implementation of the FeverPAIN clinical score (Little et al., BMJ 2013; NICE Guideline NG84 / NHS Pharmacy First) — UK counterpart to Centor Score.

## 2. Data Model

Stored in PostgreSQL schema `feverpain_score_for_acute_sore_throat` with relational tables `patient`, `clinician`, `feverpain_score`, `feverpain_score_grade`, `feverpain_score_grade_rule`, and `feverpain_score_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 5 binary items (0–5): **Low likelihood (0–1, no antibiotic)**, **Intermediate (2–3, back-up antibiotic)**, **High likelihood (4–5, immediate or back-up antibiotic)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `antibiotic-stewardship`, `incomplete-assessment`, `other`.

## 5. References

- Little P et al. Clinical score and rapid antigen detection test to guide antibiotic use for sore throats: randomised controlled trial of PRISM. BMJ. 2013;347:f6867.
- NICE Guideline NG84: Sore throat (acute): antimicrobial prescribing (2018).
