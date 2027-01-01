# Modified Early Obstetric Warning Score (MEOWS) — Living Domain Specification

## 1. Purpose

A UK NHS-aligned Modified Early Obstetric Warning Score (MEOWS) chart for pregnant and postnatal women (up to 42 days postpartum). Completes the Early Warning Score trilogy alongside NEWS2 and PEWS.

## 2. Data Model

Stored in PostgreSQL schema `modified_early_obstetric_warning_score` with relational tables `patient`, `clinician`, `meows_assessment`, `meows_assessment_grade`, `meows_assessment_grade_rule`, and `meows_assessment_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Evaluates respiratory rate, SpO₂, temperature, heart rate, systolic BP, diastolic BP, AVPU neurological status, proteinuria, pain score, abnormal lochia, and clinical appearance against RED (2 pts) and YELLOW (1 pt) obstetric trigger zones. **Routine (green):** 0 triggers (only when complete). **Repeat observations:** 1 YELLOW trigger. **Urgent review:** 1 RED or >=2 YELLOW triggers. **Emergency:** >=2 RED triggers.

Systolic blood pressure of 90 to 100 mmHg is a YELLOW trigger, as is 150 to 159. Abnormal lochia and looking unwell are scored items: the routine band needs both answered.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `maternal-emergency`, `urgent-obstetric-review`, `single-yellow-trigger`, `severe-hypertension`, `suspected-maternal-sepsis`, `incomplete-assessment`, `other`.

## 5. References

- NHS England / RCM / RCOG: National Maternity Early Warning Score (MEWS) framework (2022–2024).
- CEMACH / MBRRACE-UK: Saving Mothers' Lives maternal surveillance reports.
