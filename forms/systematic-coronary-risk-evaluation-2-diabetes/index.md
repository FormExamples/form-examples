# SCORE2-Diabetes

SCORE2-Diabetes estimates the 10-year risk of fatal and non-fatal cardiovascular disease in people with type 2 diabetes, aged 40-79, who have no cardiovascular disease. It extends SCORE2 with age at diagnosis, HbA1c, and eGFR, and is recalibrated to four European risk regions. Reference: <https://doi.org/10.1093/eurheartj/ehad260>.

## Scoring system

- **Instrument**: SCORE2-Diabetes (Eur Heart J 2023;44:2544-2556), with the published coefficients
- **Range**: 10-year risk of fatal and non-fatal cardiovascular disease as a percentage (0.0-100.0%)
- **Categories** (ESC 2023 guideline on cardiovascular disease in diabetes; the same at every age):
  - Low: < 5 %
  - Moderate: 5 - < 10 %
  - High: 10 - < 20 %
  - Very high: ≥ 20 %, or established cardiovascular disease, or severe target-organ damage

The percentage is withheld until every input is answered, and for patients the score does not cover. See [`spec/index.md`](spec/index.md) §3.

## Steps

| #   | Step                       |
| --- | -------------------------- |
| 1   | Patient Demographics       |
| 2   | Diabetes History           |
| 3   | Cardiovascular History     |
| 4   | Blood Pressure             |
| 5   | Lipid Profile              |
| 6   | Renal Function             |
| 7   | Lifestyle Factors          |
| 8   | Current Medications        |
| 9   | Complications Screening    |
| 10  | Risk Assessment Summary    |

## Directory structure

```
systematic-coronary-risk-evaluation-2-diabetes/
  front-end-with-svelte/
  front-end-with-svelte/
  back-end-with-axum/
```

## Technology

See [root index.md](../index.md) for technology stacks.
