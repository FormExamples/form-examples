# IV Infusion Pump Rate (mL/hr) & mcg/kg/min Calculator — Living Domain Specification

## 1. Purpose

Public-domain critical-care infusion calculator implementing `(mcg/kg/min × kg × 60) / (drug_mg × 1000 / vol_mL)` with ISMP Smart Infusion Pump safety verification.

## 2. Data Model

Stored in PostgreSQL schema `iv_infusion_drip_rate_and_mcg_kg_min_calculator` with relational tables `patient`, `clinician`, `iv_infusion_rate`, `iv_infusion_rate_grade`, `iv_infusion_rate_grade_rule`, and `iv_infusion_rate_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `Pump Rate (mL/hr) = (Dose_mcg/kg/min × Weight_kg × 60) / ((Drug_mg × 1000) / Diluent_mL)` with mandatory high-alert two-clinician smart-pump verification.

The pump rate is computed from the unrounded concentration; only the displayed values are rounded.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `smart-pump-double-check`, `incomplete-assessment`, `other`.

## 5. References

- ISMP Guidelines for Optimizing Safe Implementation and Use of Smart Infusion Pumps (2020).
- Intensive Care Society (UK) Standardized Intravenous Infusion Concentrations.
