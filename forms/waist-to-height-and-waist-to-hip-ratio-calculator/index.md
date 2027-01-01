# Waist-to-Height Ratio (NICE NG246) & Waist-to-Hip Ratio Calculator

Public-domain anthropometric screening calculator implementing NICE Guideline NG246 (2025 / CG189) Waist-to-Height Ratio and WHO Waist-to-Hip Ratio.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `waist-to-height-and-waist-to-hip-ratio-calculator`
- **Summary:** Central adiposity and cardiometabolic risk screen implementing the NICE NG246 'keep waist below half your height' (<0.50) rule and WHO Waist-to-Hip thresholds.
- **PostgreSQL schema:** `waist_to_height_and_waist_to_hip_ratio_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes **Waist-to-Height Ratio (WHtR)**: **Healthy (<0.50)**, **Increased central adiposity (0.50–0.59)**, **High central adiposity (>=0.60)**, plus WHO **Waist-to-Hip Ratio** flag (>=0.90 men / >=0.85 women). Ratios are compared with these cut-offs before rounding; where rounding to two decimals would reach a cut-off, the displayed value is truncated instead.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Waist, hip & height measurements (cm) | Waist circumference (cm), Hip circumference (cm), Height (cm), Biological sex (for WHO WHR threshold) |
| 4 | Clinical notes | Clinical notes |

## References

- NICE Guideline NG246: Overweight and obesity management (2025; Waist-to-height ratio thresholds).
- World Health Organization. Waist circumference and waist-hip ratio: report of a WHO expert consultation (2008).
