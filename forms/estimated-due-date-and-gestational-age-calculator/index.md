# Estimated Due Date (Naegele's Rule) & Gestational Age Calculator

Public-domain obstetric dating calculator implementing cycle-adjusted Naegele's Rule aligned with NICE NG201 (Antenatal care) and NICE NG207 (Inducing labour).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `estimated-due-date-and-gestational-age-calculator`
- **Summary:** Calculates cycle-length-adjusted Naegele's Rule EDD, exact gestational age (weeks + days), trimester screening milestones, and >= 41-week post-term induction alerts.
- **PostgreSQL schema:** `estimated_due_date_and_gestational_age_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes cycle-adjusted `EDD = LMP + 280 + (Cycle − 28) days` and **Gestational Age (weeks+days)**: **First trimester (<14w)**, **Second trimester (14–27w)**, **Third trimester (28–36w)**, **Term (37–40w)**, **Post-term induction review (>=41w)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | LMP & menstrual cycle inputs | First day of last menstrual period (LMP), Reference / assessment date, Typical cycle length (days; standard = 28) |
| 4 | Clinical notes | Clinical notes |

## References

- NICE Guideline NG201: Antenatal care (2021; ultrasound CRL dating & trimester schedule).
- NICE Guideline NG207: Inducing labour (2021; prolonged pregnancy at 41+0 weeks).
