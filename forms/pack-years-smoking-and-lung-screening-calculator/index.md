# Smoking Pack-Years & Lung Cancer Screening Eligibility Calculator

Public-domain preventive medicine calculator computing pack-years and evaluating USPSTF 2021 annual low-dose CT (LDCT) lung cancer screening thresholds (age 50–80, >=20 pack-years, current or quit <=15 years).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `pack-years-smoking-and-lung-screening-calculator`
- **Summary:** Calculates cumulative smoking pack-years ((cigarettes/day ÷ 20) × years) and screens for USPSTF 2021 low-dose CT lung cancer screening eligibility. It does not implement the UK NHS lung cancer screening criteria.
- **PostgreSQL schema:** `pack_years_smoking_and_lung_screening_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `Pack-Years = (Cigarettes/day / 20) × Years Smoked`: **Low/no exposure (<10)**, **Moderate–heavy exposure (>=10, not LDCT eligible)**, **LDCT screening eligible (age 50–80, >=20 pack-years, current or quit <=15y)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Tobacco exposure history | Age (years), Average cigarettes smoked per day, Total years smoked, Years since quitting (0 if current or never smoker), Current smoking status |
| 4 | Clinical notes | Clinical notes |

## References

- US Preventive Services Task Force (USPSTF). Screening for Lung Cancer: USPSTF Recommendation Statement. JAMA. 2021;325(10):962–970.
- UK National Screening Committee / NHS Targeted Lung Health Checks Programme.
