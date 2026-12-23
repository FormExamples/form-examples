# Framingham Risk Score for Hard Coronary Heart Disease

Estimates 10-year risk of heart attack (myocardial infarction or coronary death) in patients aged 30-79 years with no history of CHD or diabetes, using the ATP III (NCEP 2002) Framingham equation for hard coronary heart disease.

## Scoring system

- **Instrument**: Framingham Hard CHD Risk Score
- **Range**: 0-100% (10-year probability)
- **Categories**: <10% = Low, 10-19.9% = Intermediate, >=20% = High
- **Items needed**: age, sex, total cholesterol, HDL cholesterol, systolic blood
  pressure, blood pressure treatment, smoking status
- **Incomplete**: while any of the seven is unanswered there is no percentage. The
  category is shown as "Incomplete", or as "At least …" when the answers so far
  already reach a higher category.

The equation, its coefficients and their source are in
[`doc/scoring-equations.md`](doc/scoring-equations.md).

## Steps

| #   | Step                |
| --- | ------------------- |
| 1   | Patient Information |
| 2   | Demographics        |
| 3   | Smoking History     |
| 4   | Blood Pressure      |
| 5   | Cholesterol         |
| 6   | Medical History     |
| 7   | Family History      |
| 8   | Lifestyle Factors   |
| 9   | Current Medications |
| 10  | Review & Calculate  |

## Directory structure

```
framingham-risk-score-for-hard-coronary-heart-disease/
  front-end-with-html/
  front-end-with-svelte/
  front-end-with-html/
  front-end-with-svelte/
  back-end-with-axum/
```

## Technology

See [root index.md](../index.md) for technology stacks.
