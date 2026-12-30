# UK Notifiable Infectious Disease Report (UKHSA NOIDS)

Public-domain UK statutory public-health form aligned with UKHSA Notification of Infectious Diseases (NOIDS) — enforcing urgent telephone notification on clinical suspicion without waiting for lab confirmation.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `united-kingdom-notifiable-infectious-disease-report`
- **Summary:** Statutory England & Wales Health Protection (Notification) Regulations 2010 clinical notification triage (immediate HPT phone call vs 3-day written NOIDS filing).
- **PostgreSQL schema:** `united_kingdom_notifiable_infectious_disease_report`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Triages statutory reporting urgency across disease class, outbreak setting, and IPC isolation: **Not notifiable (0–1)**, **Written NOIDS within 3 days (2–4)**, **Urgent telephone UKHSA HPT immediately (>=5)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | UKHSA NOIDS statutory triage | Suspected notifiable disease category, High-risk transmission setting (school/nursery, food handler, care home, healthcare)?, Appropriate IPC isolation & PPE implemented? |
| 4 | Clinical notes | Clinical notes |

## References

- Health Protection (Notification) Regulations 2010 (SI 2010/659), Schedule 1.
- UK Health Security Agency (UKHSA): Notifiable diseases and causative organisms: how to report.
