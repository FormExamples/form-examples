# Lawton-Brody Instrumental Activities of Daily Living (IADL) Scale — Living Domain Specification

## 1. Purpose

Published Lawton-Brody Instrumental Activities of Daily Living Scale (Lawton & Brody, Gerontologist 1969) assessing complex everyday skills needed for independent community living — companion to the Barthel Index.

## 2. Data Model

Stored in PostgreSQL schema `lawton_iadl_scale` with relational tables `patient`, `clinician`, `lawton_iadl_scale`, `lawton_iadl_scale_grade`, `lawton_iadl_scale_grade_rule`, and `lawton_iadl_scale_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Awards 1 point per independent domain across 8 instrumental ADLs (total 0–8, higher is more independent; requires complete assessment): **Low function / dependent (0–3)**, **Moderate impairment (4–6)**, **High function / independent (7–8)**.

Scoring follows Lawton and Brody (1969): telephone, housekeeping, laundry, transportation and finances give 1 point for some answers that still involve help (`assisted`).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `medication-management-risk`, `financial-vulnerability`, `incomplete-assessment`, `other`.

## 5. References

- Lawton MP, Brody EM. Assessment of older people: self-maintaining and instrumental activities of daily living. Gerontologist. 1969;9(3):179–186.
