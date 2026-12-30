# BISAP Score for Acute Pancreatitis Mortality — Living Domain Specification

## 1. Purpose

Bedside implementation of the published BISAP Score (Wu et al., Gut 2008) stratifying early in-hospital mortality risk and severe acute pancreatitis within the first 24 hours of admission.

## 2. Data Model

Stored in PostgreSQL schema `bisap_score_for_pancreatitis_mortality` with relational tables `patient`, `clinician`, `bisap_score`, `bisap_score_grade`, `bisap_score_grade_rule`, and `bisap_score_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Awards +1 point for each of five criteria (total 0–5): BUN >25 mg/dL (urea >8.9 mmol/L), Impaired mental status, SIRS >=2, Age >60, Pleural effusion. **Low (0–1, complete only)**: <1% mortality. **Moderate (2)**: ~2% mortality. **High (3–5)**: 5–22%+ mortality.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `critical-care-escalation`, `impaired-mental-status`, `incomplete-assessment`, `other`.

## 5. References

- Wu BU et al. The early prediction of mortality in acute pancreatitis: a large population-based study. Gut. 2008;57(12):1698–1703.
- NICE Guideline NG104: Pancreatitis.
