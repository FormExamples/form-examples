# Cardiology Assessment

Cardiovascular evaluation using CCS Angina Classification and NYHA Heart Failure Classification with comprehensive cardiac risk profiling.

## Scoring system

- **Instrument**: CCS Angina Classification + NYHA Heart Failure Classification
- **Range**: CCS Angina Class I-IV, NYHA Heart Failure Class I-IV
- **Categories**:
  - CCS I: Angina only with strenuous exertion
  - CCS II: Slight limitation of ordinary activity
  - CCS III: Marked limitation of ordinary activity
  - CCS IV: Angina at rest or with any physical activity
  - NYHA I: No limitation of physical activity
  - NYHA II: Slight limitation; comfortable at rest
  - NYHA III: Marked limitation; comfortable only at rest
  - NYHA IV: Unable to carry on any physical activity without discomfort

## Overall risk

The form also gives an overall risk (low, moderate, high or critical), set by
the most serious finding. This is the form's own rule, not a published score;
see [`spec/index.md`](spec/index.md) §3. While an unanswered item could still
raise it, a low risk is shown as "Incomplete" and a higher one as "at least".

The assessment calculates BMI from current weight and height and estimates
METs from the selected exercise tolerance. It recomputes both when importing
a saved assessment. Either a BMI or the obesity answer can resolve that
risk factor. A recorded diagnostic finding still contributes when the
question about whether the test was performed is blank.

## Steps

| #   | Step                    |
| --- | ----------------------- |
| 1   | Demographics            |
| 2   | Chest Pain / Angina     |
| 3   | Heart Failure Symptoms  |
| 4   | Cardiac History         |
| 5   | Arrhythmia & Conduction |
| 6   | Risk Factors            |
| 7   | Diagnostic Results      |
| 8   | Current Medications     |
| 9   | Allergies               |
| 10  | Social & Functional     |

## Directory structure

```
cardiology-assessment/
  front-end-with-svelte/
  front-end-with-svelte/
  back-end-with-axum/
```

## Technology

See [root index.md](../index.md) for technology stacks.
