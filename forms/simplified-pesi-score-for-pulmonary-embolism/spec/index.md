# Simplified PESI (sPESI) Score for Pulmonary Embolism — Living Domain Specification

## 1. Purpose

Bedside implementation of the published Simplified Pulmonary Embolism Severity Index (sPESI; Jiménez et al., Arch Intern Med 2010), recommended by NICE NG158 and ESC PE guidelines as the downstream companion to Wells PE and PERC.

## 2. Data Model

Stored in PostgreSQL schema `simplified_pesi_score_for_pulmonary_embolism` with relational tables `patient`, `clinician`, `simplified_pesi_score`, `simplified_pesi_score_grade`, `simplified_pesi_score_grade_rule`, and `simplified_pesi_score_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Awards +1 point for each of six criteria (total 0–6): Age >80, Cancer, Chronic cardiopulmonary disease, HR >=110, SBP <100, SpO2 <90%. **Low risk (0, complete only):** ~1.0% 30-day mortality (outpatient candidate). **High risk (>=1):** ~10.9% 30-day mortality (inpatient management).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `haemodynamic-instability`, `hypoxaemia`, `incomplete-assessment`, `other`.

## 5. References

- Jiménez D et al. Simplification of the Pulmonary Embolism Severity Index for Prognostication in Patients With Acute Symptomatic Pulmonary Embolism. Arch Intern Med. 2010;170(15):1383–1389.
- NICE Guideline NG158: Venous thromboembolic diseases: diagnosis, management and thrombophilia testing.
- ESC Guidelines on the diagnosis and management of acute pulmonary embolism (2019).
