# US Navy Circumference Body Fat Percentage Calculator

Public-domain anthropometry calculator implementing the US Navy / Hodgdon-Beckett circumference body-density equations (Naval Health Research Center, 1984).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `body-fat-percentage-navy-calculator`
- **Summary:** Sex-specific Hodgdon-Beckett US Navy tape-measure body fat percentage calculator with ACE fitness bands and RED-S essential-fat floor alerts.
- **PostgreSQL schema:** `body_fat_percentage_navy_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes body fat % from sex-specific log10 circumference equations: **Below essential-fat floor (<5% men / <13% women)**, **Healthy / fitness range (5–24.9% men / 13–31.9% women)**, **Elevated / obesity range (>=25% men / >=32% women)**.

The male equation uses neck, waist and height; the female equation also uses the hip. The hip circumference is required only for women.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Tape-measure circumferences (cm) | Biological sex, Height (cm), Neck circumference (cm), Waist circumference (cm), Hip circumference (cm; women only) |
| 4 | Clinical notes | Clinical notes |

## References

- Hodgdon JA, Beckett MB. Prediction of percent body fat for U.S. Navy men and women from body circumferences and height. Naval Health Research Center Report 84-11 & 84-29 (1984).
- American Council on Exercise (ACE) Body Fat Percentage Norms & IOC Consensus Statement on RED-S (2023).
