# PASI — Psoriasis Area and Severity Index

Public-domain implementation of the Psoriasis Area and Severity Index (Fredriksson & Pettersson, Dermatologica 1978; NICE CG153) — companion to Dermatology Assessment.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `pasi-psoriasis-area-and-severity-index`
- **Summary:** Four-region dermatology psoriasis severity calculator (0–72) weighting Head (0.1), Upper Limbs (0.2), Trunk (0.3), and Lower Limbs (0.4).
- **PostgreSQL schema:** `pasi_psoriasis_area_and_severity_index`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `PASI = 0.1*Ah*Sh + 0.2*Au*Su + 0.3*At*St + 0.4*Al*Sl` (each Area 0–6; each Severity sum Erythema+Induration+Desquamation 0–12; total 0.0–72.0): **Mild (<5.0)**, **Moderate (5.0–9.9)**, **Severe / systemic-biologic threshold (>=10.0)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | PASI 4 body regions (0–72) | Head & neck area (0–6), Head & neck severity sum E+I+D (0–12), Upper limbs area (0–6), Upper limbs severity sum E+I+D (0–12), Trunk area (0–6)... |
| 4 | Clinical notes | Clinical notes |

## References

- Fredriksson T, Pettersson U. Severe psoriasis — oral therapy with a new retinoid. Dermatologica. 1978;157(4):238–244.
- NICE Guideline CG153: Psoriasis: assessment and management.
