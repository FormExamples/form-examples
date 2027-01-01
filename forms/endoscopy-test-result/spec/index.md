# Endoscopy Test Result — Living Domain Specification

## 1. Purpose

A UK NHS-aligned gastrointestinal endoscopy procedure result (report) covering OGD, colonoscopy, flexible sigmoidoscopy, ERCP, EUS, and capsule endoscopy — completing the pair with Endoscopy Test Request.

## 2. Data Model

Stored in PostgreSQL schema `endoscopy_test_result` with relational tables `patient`, `clinician`, `endoscopy_test_result`, `endoscopy_test_result_grade`, `endoscopy_test_result_grade_rule`, and `endoscopy_test_result_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Four-axis deterministic interpretation engine: Axis A result classification (`normal`/`abnormal`/`critical`/`inconclusive`), Axis B abnormality severity (`none`/`minor`/`moderate`/`major`), Axis C report completeness (0–100%), and Axis D follow-up urgency (`routine`/`recommended`/`urgent`/`critical-alert`). Suspected malignancy, active GI bleeding, or perforation auto-escalates to `critical-alert`.

With no recorded finding, a poor preparation, an intended extent not reached or a cancelled report gives `inconclusive`, never `normal`. A complication recorded as "other" withholds the classification and is flagged; procedural bleeding raises a high-priority flag. `sedationUsed` and `biopsyTaken` are saved and exported with the report; the graded summary does not show them, and they do not change the grade.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `critical-result-alert`, `abnormal-requiring-action`, `urgent-referral`, `inadequate-technique`, `incomplete-assessment`, `other`.

## 5. References

- British Society of Gastroenterology (BSG) / JAG Endoscopy Quality Standards (2023).
- NICE NG12: Suspected cancer: recognition and referral.
- ESGE / BSG Guidelines on Gastrointestinal Endoscopy Reporting.
