# MASCC Risk Index for Febrile Neutropenia — Living Domain Specification

## 1. Purpose

Public-domain oncology risk index (Klastersky et al., J Clin Oncol 2000; ASCO/IDSA/ESMO/NICE CG151) — higher score is lower risk (max 26).

## 2. Data Model

Stored in PostgreSQL schema `mascc_febrile_neutropenia_risk_index` with relational tables `patient`, `clinician`, `mascc_risk_index`, `mascc_risk_index_grade`, `mascc_risk_index_grade_rule`, and `mascc_risk_index_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 7 weighted clinical criteria (0–26; higher is lower risk and requires complete scoring): **Low risk / outpatient eligible (>=21)**, **High risk / inpatient IV (15–20)**, **Very high risk / critical care (<15)**.

Hypotension, or severe symptoms or a moribund state, excludes the outpatient band whatever the total (ASCO/IDSA 2018). The high-priority flag is raised for those, or once no remaining answer could bring the total to 21; a blank form raises only the incomplete flag.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `inpatient-iv-sepsis-mandatory`, `incomplete-assessment`, `other`.

## 5. References

- Klastersky J et al. The Multinational Association for Supportive Care in Cancer risk index: a multinational scoring system for identifying low-risk febrile neutropenic cancer patients. J Clin Oncol. 2000;18(16):3038–3051.
- Taplitz RA et al. Outpatient Management of Fever and Neutropenia in Adults Treated for Malignancy: ASCO and IDSA Clinical Practice Guideline Update. J Clin Oncol. 2018.
