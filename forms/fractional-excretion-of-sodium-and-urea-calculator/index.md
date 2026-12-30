# Fractional Excretion of Sodium (FENa) & Urea (FEUrea) Calculator

Public-domain nephrology calculator implementing FENa (Espinel, JAMA 1976) and FEUrea (Carvounis et al., Kidney Int 2002) with automatic diuretic-exposure routing.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `fractional-excretion-of-sodium-and-urea-calculator`
- **Summary:** Acute kidney injury (AKI) diagnostic calculator differentiating pre-renal hypoperfusion from intrinsic ATN, automatically switching to FEUrea during diuretic therapy.
- **PostgreSQL schema:** `fractional_excretion_of_sodium_and_urea_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Off diuretics uses **FENa** (`<1%` pre-renal, `1–2%` indeterminate, `>2%` intrinsic ATN). On diuretics switches automatically to **FEUrea** (`<=35%` pre-renal, `36–50%` indeterminate, `>50%` intrinsic ATN).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Paired serum & spot urine chemistry | Serum sodium (mmol/L), Spot urine sodium (mmol/L), Serum creatinine (µmol/L), Spot urine creatinine (mmol/L), Serum urea (mmol/L)... |
| 4 | Clinical notes | Clinical notes |

## References

- Espinel CH. The FENa test. Use in the differential diagnosis of acute renal failure. JAMA. 1976;236(6):579–581.
- Carvounis CP, Nisar S, Guro-Razuman S. Significance of the fractional excretion of urea in the differential diagnosis of acute renal failure. Kidney Int. 2002;62(6):2223–2229.
