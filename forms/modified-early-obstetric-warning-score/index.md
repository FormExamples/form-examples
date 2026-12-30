# Modified Early Obstetric Warning Score (MEOWS)

A UK NHS-aligned Modified Early Obstetric Warning Score (MEOWS) chart for pregnant and postnatal women (up to 42 days postpartum). Completes the Early Warning Score trilogy alongside NEWS2 and PEWS.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `modified-early-obstetric-warning-score`
- **Summary:** Maternal physiological track-and-trigger chart detecting early obstetric deterioration via RED and YELLOW threshold zones.
- **PostgreSQL schema:** `modified_early_obstetric_warning_score`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Evaluates respiratory rate, SpO₂, temperature, heart rate, systolic BP, diastolic BP, AVPU neurological status, proteinuria, pain score, abnormal lochia, and clinical appearance against RED (2 pts) and YELLOW (1 pt) obstetric trigger zones. **Routine (green):** 0 triggers (only when complete). **Repeat observations:** 1 YELLOW trigger. **Urgent review:** 1 RED or >=2 YELLOW triggers. **Emergency:** >=2 RED triggers.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time of observation, Maternity setting |
| 2 | Patient & pregnancy phase | Patient identifier, Pregnancy phase |
| 3 | Vital signs | Respiratory rate (breaths/min), Oxygen saturation SpO2 (%), Temperature (°C), Heart rate (beats/min), Systolic blood pressure (mmHg)... |
| 4 | Neurological status | AVPU neurological response |
| 5 | Obstetric & symptom triggers | Urine proteinuria, Pain score (0–3), Abnormal / offensive lochia or heavy bleeding?, Does the woman look clinically unwell? |
| 6 | Clinical notes | Clinical notes |

## References

- NHS England / RCM / RCOG: National Maternity Early Warning Score (MEWS) framework (2022–2024).
- CEMACH / MBRRACE-UK: Saving Mothers' Lives maternal surveillance reports.
