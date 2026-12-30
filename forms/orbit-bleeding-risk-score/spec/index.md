# ORBIT-AF Bleeding Risk Score — Living Domain Specification

## 1. Purpose

Public-domain implementation of the ORBIT-AF Bleeding Risk Score (O'Brien et al., Eur Heart J 2015; NICE NG196 recommended over HAS-BLED) — companion to CHA2DS2-VASc and HAS-BLED.

## 2. Data Model

Stored in PostgreSQL schema `orbit_bleeding_risk_score` with relational tables `patient`, `clinician`, `orbit_bleeding`, `orbit_bleeding_grade`, `orbit_bleeding_grade_rule`, and `orbit_bleeding_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 5 weighted factors (0–7): **Low risk (0–2)**, **Medium risk (3)**, **High risk (4–7)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `modifiable-bleeding-risk`, `incomplete-assessment`, `other`.

## 5. References

- O'Brien EC et al. The ORBIT bleeding score: a simple bedside score to assess bleeding risk in atrial fibrillation. Eur Heart J. 2015;36(46):3258–3264.
- NICE Guideline NG196: Atrial fibrillation: diagnosis and management (2021).
