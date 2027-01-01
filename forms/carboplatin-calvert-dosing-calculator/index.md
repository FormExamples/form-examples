# Carboplatin Calvert Formula AUC Dosing Calculator

Public-domain oncology SACT calculator implementing the Calvert Formula (Calvert et al., J Clin Oncol 1989) with FDA/GOG 2010 GFR cap at 125 mL/min to prevent fatal myelosuppression.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `carboplatin-calvert-dosing-calculator`
- **Summary:** Calculates total carboplatin chemotherapy dose (mg) via Dose = Target AUC × (GFR + 25) with mandatory FDA/GOG 125 mL/min GFR cap and severe-renal hold guards.
- **PostgreSQL schema:** `carboplatin_calvert_dosing_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `Dose (mg) = Target AUC × (min(GFR, 125) + 25)`: **Standard Calvert dose**, **Capped at GFR 125 limit**, or **Severe renal hold review (GFR < 30)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Target AUC & patient GFR | Target AUC (mg·min/mL; typically 2–7), Patient GFR (mL/min; nuclear medicine or Cockcroft-Gault) |
| 4 | Clinical notes | Clinical notes |

## References

- Calvert AH et al. Carboplatin dosage: prospective evaluation of a simple formula based on renal function. J Clin Oncol. 1989;7(11):1748–1756.
- US FDA / Gynecologic Oncology Group (GOG) Carboplatin Dosing Guidance: Mandatory 125 mL/min GFR cap with IDMS-calibrated creatinine.
