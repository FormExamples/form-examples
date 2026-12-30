# Newborn Postnatal Weight-Loss Percentage Calculator

Public-domain neonatal midwifery and paediatric safety calculator implementing NICE Guideline NG75 (Faltering growth — early days of life) postnatal weight-loss escalation thresholds.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `neonate-weight-loss-percentage-calculator`
- **Summary:** Calculates neonatal percentage weight loss from birth weight with NICE NG75 feeding-review (>=7%), urgent hypernatraemic-dehydration (>=10%), and critical (>=12%) thresholds.
- **PostgreSQL schema:** `neonate_weight_loss_percentage_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `Weight Loss (%) = ((Birth_g − Current_g) / Birth_g) × 100`: **Expected (<7.0%)**, **Feeding review (7.0–9.9%)**, **Significant — urgent assessment (10.0–11.9%)**, **Critical (>=12.0%)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Birth & current newborn weights (grams) | Birth weight (grams), Current weight (grams), Postnatal age (days) |
| 4 | Clinical notes | Clinical notes |

## References

- NICE Guideline NG75: Faltering growth: recognition and management of faltering growth in children (2017; threshold >10% loss in early days of life).
- Paul IM et al. Weight Change Nomograms for the First Month After Birth. Pediatrics. 2016;138(6):e20162625.
