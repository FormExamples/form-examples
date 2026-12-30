# Mid-Parental Target Height Calculator (Tanner Formula)

Public-domain paediatric growth calculator implementing Tanner's Mid-Parental Target Height formula ((Mother + Father ± 13 cm) / 2) used on UK-WHO and CDC growth charts.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `mid-parental-target-height-calculator`
- **Summary:** Calculates a child's genetic target adult height and 95% prediction interval (± 8.5 cm) from measured maternal and paternal heights.
- **PostgreSQL schema:** `mid_parental_target_height_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `Target Height = (Mother_cm + Father_cm + (+13 boy / −13 girl)) / 2` with a 95% prediction band of `± 8.5 cm`.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Parental heights & child sex | Mother height (cm), Father height (cm), Child biological sex |
| 4 | Clinical notes | Clinical notes |

## References

- Tanner JM, Goldstein H, Whitehouse RH. Standards for children's height at ages 2–9 years allowing for height of parents. Arch Dis Child. 1970;45(244):755–762.
- RCPCH UK-WHO Growth Charts (2–18 years) Adult Height Predictor guidance.
