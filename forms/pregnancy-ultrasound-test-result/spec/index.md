# Pregnancy Ultrasound Test Result — Living Domain Specification

## 1. Purpose

A UK NHS-aligned obstetric ultrasound report aligned with ISUOG, RCOG, and NHS FASP guidance — completing the pair with Pregnancy Ultrasound Test Request.

## 2. Data Model

Stored in PostgreSQL schema `pregnancy_ultrasound_test_result` with relational tables `patient`, `clinician`, `pregnancy_ultrasound_test_result`, `pregnancy_ultrasound_test_result_grade`, `pregnancy_ultrasound_test_result_grade_rule`, and `pregnancy_ultrasound_test_result_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Four-axis deterministic interpretation engine: Axis A classification, Axis B abnormality severity, Axis C report completeness (0–100%), and Axis D follow-up urgency. Suspected ectopic pregnancy, absent fetal cardiac activity, vasa praevia, or absent/reversed end-diastolic umbilical Doppler flow auto-escalates to `critical-alert`.

With no recorded finding, limited or non-diagnostic views, a cancelled report or a fetal count of 0 give `inconclusive`, never `normal`. A fetal count of 0 is followed up within 48 hours (NICE NG126) and raises a high-priority flag; placenta praevia and structural anomaly raise one too. `gestationWeeks` is saved and exported with the report; the graded summary does not show it, and it does not change the grade.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `critical-result-alert`, `abnormal-requiring-action`, `urgent-referral`, `inadequate-technique`, `incomplete-assessment`, `other`.

## 5. References

- ISUOG Practice Guidelines: 11–14 week, mid-trimester anomaly, and fetal biometry scans.
- NHS Fetal Anomaly Screening Programme (FASP) handbook.
- RCOG Green-top Guideline No. 31 (Small-for-Gestational-Age Fetus) & No. 27a (Placenta Praevia).
