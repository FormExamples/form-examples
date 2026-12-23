# Predicting Risk of Cardiovascular Disease Events (PREVENT)

AHA PREVENT risk calculator predicting 10- and 30-year risk of total cardiovascular disease (and its subtypes atherosclerotic CVD and heart failure) in patients aged 30-79 without known CVD. Incorporates kidney function as a predictor. This form calculates the base equations.

Reference: [MDCalc — PREVENT](https://www.mdcalc.com/calc/10491/predicting-risk-cardiovascular-disease-events-prevent)

## Scoring system

- **Instrument**: AHA PREVENT equations (2023)
- **Range**: 10-year and 30-year risk as percentages (0.0-100.0%)
- **Predicted outcomes**: total CVD, atherosclerotic CVD (ASCVD), heart failure (HF)
- **Method**: the published base equations, listed with their source in
  [`doc/prevent-equations.md`](doc/prevent-equations.md)
- **Categories** (10-year total CVD):
  - Low: < 5 %
  - Borderline: 5 - < 7.5 %
  - Intermediate: 7.5 - < 20 %
  - High: ≥ 20 %

PREVENT has no categories of its own. These are the 2019 ACC/AHA cut-points, which were
set for ASCVD risk.

While an input is unanswered there are no percentages, and the category is "Incomplete",
or "At least …" when the answers so far already reach a higher category. There is no
result with known CVD or outside the limits of the equations, and no 30-year risk above
age 59.

## Steps

| #   | Step                              |
| --- | --------------------------------- |
| 1   | Demographics                      |
| 2   | Blood Pressure                    |
| 3   | Cholesterol & Lipids              |
| 4   | Metabolic Health (BMI, HbA1c)     |
| 5   | Renal Function (eGFR, ACR)        |
| 6   | Smoking History                   |
| 7   | Medical History                   |
| 8   | Current Medications               |
| 9   | Review & Calculate                |

## Directory structure

```
predicting-risk-of-cardiovascular-disease-events/
  front-end-with-svelte/
  front-end-with-svelte/
  back-end-with-axum/
```

## Technology

See [root index.md](../index.md) for technology stacks.
