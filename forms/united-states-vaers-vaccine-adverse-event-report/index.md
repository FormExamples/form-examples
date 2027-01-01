# US CDC/FDA VAERS Vaccine Adverse Event Report

Public-domain US CDC/FDA VAERS clinical safety form — pairing directly with Vaccinations Assessment, Vaccinations Checklist, and Adverse Drug Reaction Report.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `united-states-vaers-vaccine-adverse-event-report`
- **Summary:** Vaccine Adverse Event Reporting System (VAERS) clinical triage and statutory serious-AEFI reporting checklist (42 U.S.C. 300aa-25).
- **PostgreSQL schema:** `united_states_vaers_vaccine_adverse_event_report`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Triages adverse events following immunization across statutory serious criteria and batch traceability: **Non-serious local reaction (0–1)**, **Standard VAERS report (2–3, or any legally reportable event)**, **Mandatory urgent serious-AEFI VAERS report (>=4)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | VAERS seriousness & traceability criteria | Life-threatening reaction (e.g. anaphylaxis) or death?, Inpatient hospitalization, permanent disability, or congenital anomaly?, Required ED or urgent medical visit?, In the VAERS Table of Reportable Events (within its time interval), or a package-insert contraindication to further doses?, Vaccine manufacturer, brand, lot number, and injection site recorded? |
| 4 | Clinical notes | Clinical notes |

## References

- CDC / FDA Vaccine Adverse Event Reporting System (VAERS) Form 2.0 (vaers.hhs.gov).
- National Childhood Vaccine Injury Act (42 U.S.C. § 300aa-25) & VAERS Table of Reportable Events Following Vaccination.
