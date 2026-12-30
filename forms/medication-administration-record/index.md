# Inpatient Medication Administration Record (MAR) Safety Check

Inpatient nursing medication-safety record implementing ISMP High-Alert Medications and NHS Patient Safety Alert (NPSA/2010/RRR009) omitted-critical-medicine guardrails — pairing with Medication Reconciliation and Structured Medication Review.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `medication-administration-record`
- **Summary:** Structured Five-Rights verification, allergy check, high-alert double-check, and omitted critical-dose escalation record.
- **PostgreSQL schema:** `medication_administration_record`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Scores 4 mandatory medication-safety checks (0–4; complete assessment required for safe clearance): **Safe administration complete (4/4)**, **Safety check gap — hold (2–3)**, **Critical safety stop (0–1)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | MAR safety verification (0–4) | Five Rights verified (patient, drug, dose, route, time)?, Allergy & contraindication status checked?, High-alert drug independent double-check, Dose administration outcome |
| 4 | Clinical notes | Clinical notes |

## References

- ISMP List of High-Alert Medications in Acute Care Settings (2024).
- NHS National Patient Safety Agency Rapid Response Report NPSA/2010/RRR009: Reducing harm from omitted and delayed medicines in hospital.
