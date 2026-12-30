# IV Infusion Pump Rate (mL/hr) & mcg/kg/min Calculator

Public-domain critical-care infusion calculator implementing `(mcg/kg/min × kg × 60) / (drug_mg × 1000 / vol_mL)` with ISMP Smart Infusion Pump safety verification.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `iv-infusion-drip-rate-and-mcg-kg-min-calculator`
- **Summary:** Converts weight-based continuous infusion doses (mcg/kg/min) and syringe/bag concentration (mg in mL) into exact smart-pump mL/hr rates with ISMP double-check guards.
- **PostgreSQL schema:** `iv_infusion_drip_rate_and_mcg_kg_min_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `Pump Rate (mL/hr) = (Dose_mcg/kg/min × Weight_kg × 60) / ((Drug_mg × 1000) / Diluent_mL)` with mandatory high-alert two-clinician smart-pump verification.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Weight, target dose & bag/syringe concentration | Patient dosing weight (kg), Target continuous dose (mcg/kg/min), Total drug in syringe/bag (mg), Total diluent volume (mL), Vasopressor, inotrope, or ISMP high-alert medication? |
| 4 | Clinical notes | Clinical notes |

## References

- ISMP Guidelines for Optimizing Safe Implementation and Use of Smart Infusion Pumps (2020).
- Intensive Care Society (UK) Standardized Intravenous Infusion Concentrations.
