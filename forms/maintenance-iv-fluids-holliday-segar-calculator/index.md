# Maintenance IV Fluids Calculator (Holliday-Segar 4-2-1 Rule)

Public-domain implementation of the Holliday-Segar 4-2-1 formula (Holliday & Segar, Pediatrics 1957; NICE Guideline NG29 isotonic maintenance fluid safety standard).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `maintenance-iv-fluids-holliday-segar-calculator`
- **Summary:** Calculates hourly (mL/hr) and 24-hour maintenance intravenous fluid rates using the 4-2-1 rule with optional 2/3 SIADH restriction and 100 mL/hr adult ceiling cap.
- **PostgreSQL schema:** `maintenance_iv_fluids_holliday_segar_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `4 mL/kg/hr` (first 10 kg) + `2 mL/kg/hr` (next 10 kg) + `1 mL/kg/hr` (each kg > 20 kg), capped at 100 mL/hr (2,400 mL/day) with optional 2/3 restriction for SIADH/CNS/respiratory illness.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Weight & maintenance protocol | Body weight (kg), Maintenance fluid regimen |
| 4 | Clinical notes | Clinical notes |

## References

- Holliday MA, Segar WE. The maintenance need for water in parenteral fluid therapy. Pediatrics. 1957;19(5):823–832.
- NICE Guideline NG29: Intravenous fluid therapy in children and young people in hospital (2015 / updated 2020).
