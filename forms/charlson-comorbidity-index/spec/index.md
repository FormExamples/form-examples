# Charlson Comorbidity Index (Age-Adjusted CCI) — Living Domain Specification

## 1. Purpose

Public-domain implementation of the Age-Adjusted Charlson Comorbidity Index (Charlson et al., J Chronic Dis 1987 & J Clin Epidemiol 1994) using mutually exclusive severity tiers to prevent double-counting.

## 2. Data Model

Stored in PostgreSQL schema `charlson_comorbidity_index` with relational tables `patient`, `clinician`, `charlson_cci`, `charlson_cci_grade`, `charlson_cci_grade_rule`, and `charlson_cci_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums age points (0–4) and weighted chronic conditions (1, 2, 3, or 6 points each): **No comorbidity (0)**, **Mild (1–2)**, **Moderate–high (3–4)**, **Very high (>=5, estimated 10-year survival <=21%)**.

The systemic comorbidity count goes up to all five conditions; the stored value `3-plus` means three.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `high-mortality-burden`, `incomplete-assessment`, `other`.

## 5. References

- Charlson ME, Pompei P, Ales KL, MacKenzie CR. A new method of classifying prognostic comorbidity in longitudinal studies: development and validation. J Chronic Dis. 1987;40(5):373–383.
- Charlson M, Szatrowski TP, Peterson J, Gold J. Validation of a combined comorbidity index. J Clin Epidemiol. 1994;47(11):1245–1251.
