# Winter's Formula Calculator for Metabolic Acidosis — Living Domain Specification

## 1. Purpose

Public-domain acid-base calculator implementing Winter's Formula (Albert, Dell & Winters, Ann Intern Med 1967) — direct companion to Anion Gap Calculator.

## 2. Data Model

Stored in PostgreSQL schema `winters_formula_metabolic_acidosis_calculator` with relational tables `patient`, `clinician`, `winters_acidosis`, `winters_acidosis_grade`, `winters_acidosis_grade_rule`, and `winters_acidosis_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `Expected PaCO2 = 1.5 × HCO3- + 8 ± 2 mmHg`: **Appropriate compensation** (within ±2 mmHg), **Concomitant respiratory alkalosis** (PaCO2 below range), **Concomitant respiratory acidosis** (PaCO2 above range — ventilatory fatigue alert).

Winter's formula applies only to a metabolic acidosis: with bicarbonate 22 mmol/L or more the result is not applicable and no band is given; a PaCO2 above 45 mmHg is still flagged.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `ventilatory-failure-alert`, `incomplete-assessment`, `other`.

## 5. References

- Albert MS, Dell RB, Winters RW. Quantitative displacement of acid-base equilibrium in metabolic acidosis. Ann Intern Med. 1967;66(2):312–322.
- Berend K, de Vries AP, Gans RO. Physiological approach to assessment of acid-base disturbances. N Engl J Med. 2014;371(15):1434–1445.
