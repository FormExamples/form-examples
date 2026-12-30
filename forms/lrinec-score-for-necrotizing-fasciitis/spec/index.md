# LRINEC Score for Necrotizing Fasciitis — Living Domain Specification

## 1. Purpose

Public-domain implementation of the LRINEC Score (Wong et al., Crit Care Med 2004) with mandatory safety guard emphasizing that clinical suspicion overrides a low LRINEC score.

## 2. Data Model

Stored in PostgreSQL schema `lrinec_score_for_necrotizing_fasciitis` with relational tables `patient`, `clinician`, `lrinec_score`, `lrinec_score_grade`, `lrinec_score_grade_rule`, and `lrinec_score_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 6 laboratory parameters (0–13): **Low LRINEC — does not exclude (0–5)**, **Intermediate (6–7)**, **High risk (>=8)**. Clinical red flags trigger immediate high-priority override alert regardless of score.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `clinical-override-alert`, `urgent-surgical-escalation`, `incomplete-assessment`, `other`.

## 5. References

- Wong CH et al. The LRINEC (Laboratory Risk Indicator for Necrotizing Fasciitis) score: a tool for distinguishing necrotizing fasciitis from other soft tissue infections. Crit Care Med. 2004;32(7):1535–1541.
- Fernando SM et al. Necrotizing Soft Tissue Infection: Diagnostic Accuracy of Physical Examination, Imaging, and LRINEC Score. Ann Surg. 2019;269(1):58–65.
