# Heart Health Check

NHS Heart Health Check: a structured record of cardiovascular risk factors and the QRISK3 inputs, with clinical findings and safety flags. It does not calculate a 10-year risk or a heart age; the QRISK3 calculator is at <https://qrisk.org>.

## Scoring system

- **Instrument**: none calculated. The NHS Health Check uses QRISK3, which is licensed software of ClinRisk Ltd. The form holds no QRISK3 coefficients and no substitute formula.
- **Withheld**: the 10-year risk percentage, the risk category, and the heart age. The form gives no statin advice.
- **Input status**: inputs complete, incomplete, or QRISK3 not valid (age outside 25–84)
- **Findings and flags**: based on the recorded answers alone

## Steps

| #  | Step                     | Section Key           |
| -- | ------------------------ | --------------------- |
| 1  | Patient Information      | patientInformation    |
| 2  | Demographics & Ethnicity | demographicsEthnicity |
| 3  | Blood Pressure           | bloodPressure         |
| 4  | Cholesterol              | cholesterol           |
| 5  | Medical Conditions       | medicalConditions     |
| 6  | Family History           | familyHistory         |
| 7  | Smoking & Alcohol        | smokingAlcohol        |
| 8  | Physical Activity & Diet | physicalActivityDiet  |
| 9  | Body Measurements        | bodyMeasurements      |
| 10 | Review & Calculate       | reviewCalculate       |

## Directory structure

```
heart-health-check/
  doc/                                          # Additional documentation
  front-end-with-html/                         # Patient form (HTML/CSS/JS)
  front-end-with-html/                    # Dashboard (HTML/CSS/JS)
  front-end-with-svelte/                       # Patient form (SvelteKit + Tailwind)
  front-end-with-svelte/                  # Dashboard (SvelteKit + SVAR)
  back-end-with-axum/  # Backend (Rust + Axum JSON API)
  sql/                               # PostgreSQL schema migrations
```

## Technology

See [root index.md](../index.md) for technology stacks.
