# Pregnancy Ultrasound Test Result

A UK NHS-aligned obstetric ultrasound report aligned with ISUOG, RCOG, and NHS FASP guidance — completing the pair with Pregnancy Ultrasound Test Request.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `pregnancy-ultrasound-test-result`
- **Summary:** Structured obstetric ultrasound report with four-axis grading (classification, severity, completeness, follow-up urgency).
- **PostgreSQL schema:** `pregnancy_ultrasound_test_result`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Four-axis deterministic interpretation engine: Axis A classification, Axis B abnormality severity, Axis C report completeness (0–100%), and Axis D follow-up urgency. Suspected ectopic pregnancy, absent fetal cardiac activity, vasa praevia, or absent/reversed end-diastolic umbilical Doppler flow auto-escalates to `critical-alert`.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Report identification | Originating request reference, Report status, Scan date, Report date |
| 2 | Examination & dating | Obstetric scan type, Gestational age (completed weeks), Number of fetuses, Examination adequacy, Clinical history & indication |
| 3 | Structured obstetric findings | Suspected ectopic pregnancy, Absent fetal cardiac activity (miscarriage / IUFD), Suspected vasa praevia, Absent or reversed end-diastolic umbilical Doppler flow, Low-lying placenta / placenta praevia... |
| 4 | Impression & communication | Findings narrative, Impression / conclusion, Structured reporting label, Recommended follow-up, Critical result communicated to obstetric team... |

## References

- ISUOG Practice Guidelines: 11–14 week, mid-trimester anomaly, and fetal biometry scans.
- NHS Fetal Anomaly Screening Programme (FASP) handbook.
- RCOG Green-top Guideline No. 31 (Small-for-Gestational-Age Fetus) & No. 27a (Placenta Praevia).
