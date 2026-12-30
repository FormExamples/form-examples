# Corrected Phenytoin Calculator (Winter-Tozer / Sheiner-Tozer)

Public-domain therapeutic drug monitoring calculator implementing the Winter-Tozer / Sheiner-Tozer Equation (Tozer & Winter, 1980) for hypoalbuminaemia and uraemia.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `corrected-phenytoin-winter-tozer-calculator`
- **Summary:** Adjusts total serum phenytoin (mg/L) for hypoalbuminaemia and end-stage renal failure (CrCl < 10 mL/min) with toxicity (>20 mg/L) and free-level guardrails.
- **PostgreSQL schema:** `corrected_phenytoin_winter_tozer_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `Corrected Phenytoin = Measured / (coeff × (Albumin_g/L / 10) + 0.1)` where `coeff = 0.2` (standard) or `0.1` (CrCl < 10 mL/min): **Subtherapeutic (<10 mg/L)**, **Therapeutic (10–20)**, **Toxic (>20)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Phenytoin, albumin & renal failure status | Measured total phenytoin (mg/L or mcg/mL), Serum albumin (g/L; multiply g/dL by 10), Severe renal failure / ESRD (CrCl < 10 mL/min)? |
| 4 | Clinical notes | Clinical notes |

## References

- Sheiner LB, Tozer TN. Clinical pharmacokinetics: the use of plasma concentrations of drugs. In: Melmon KL, Morrelli HF, eds. Clinical Pharmacology (2nd ed., 1978).
- Winter ME. Basic Clinical Pharmacokinetics (5th ed.) — Phenytoin protein-binding adjustment.
