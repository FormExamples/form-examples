# Winter's Formula Calculator for Metabolic Acidosis

Public-domain acid-base calculator implementing Winter's Formula (Albert, Dell & Winters, Ann Intern Med 1967) — direct companion to Anion Gap Calculator.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `winters-formula-metabolic-acidosis-calculator`
- **Summary:** Predicts expected arterial PaCO₂ (1.5 × HCO₃⁻ + 8 ± 2 mmHg) in metabolic acidosis to detect concomitant respiratory acidosis or alkalosis.
- **PostgreSQL schema:** `winters_formula_metabolic_acidosis_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `Expected PaCO2 = 1.5 × HCO3- + 8 ± 2 mmHg`: **Appropriate compensation** (within ±2 mmHg), **Concomitant respiratory alkalosis** (PaCO2 below range), **Concomitant respiratory acidosis** (PaCO2 above range — ventilatory fatigue alert).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Arterial blood gas inputs | Serum bicarbonate HCO3- (mmol/L), Measured arterial PaCO2 (mmHg) |
| 4 | Clinical notes | Clinical notes |

## References

- Albert MS, Dell RB, Winters RW. Quantitative displacement of acid-base equilibrium in metabolic acidosis. Ann Intern Med. 1967;66(2):312–322.
- Berend K, de Vries AP, Gans RO. Physiological approach to assessment of acid-base disturbances. N Engl J Med. 2014;371(15):1434–1445.
