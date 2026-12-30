# International Prostate Symptom Score (IPSS) — Living Domain Specification

## 1. Purpose

Public-domain implementation of the AUA/WHO International Prostate Symptom Score (Barry et al., J Urol 1992; NICE CG97) — companion to Urology Assessment.

## 2. Data Model

Stored in PostgreSQL schema `international_prostate_symptom_score` with relational tables `patient`, `clinician`, `ipss_luts_score`, `ipss_luts_score_grade`, `ipss_luts_score_grade_rule`, and `ipss_luts_score_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 7 LUTS items (0–5 each, total 0–35): **Mild (0–7)**, **Moderate (8–19)**, **Severe (20–35)**, with separate Quality-of-Life bother tracking (0–6; flag at >=4).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `high-symptom-bother`, `incomplete-assessment`, `other`.

## 5. References

- Barry MJ et al. The American Urological Association symptom index for benign prostatic hyperplasia. J Urol. 1992;148(5):1549–1557.
- NICE Guideline CG97: Lower urinary tract symptoms in men: management.
