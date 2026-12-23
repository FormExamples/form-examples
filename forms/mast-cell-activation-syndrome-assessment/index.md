# Mast Cell Activation Syndrome (MCAS) Assessment

MCAS symptom evaluation across dermatological, gastrointestinal, cardiovascular, respiratory, and neurological systems with trigger identification.

## Scoring system

- **Instrument**: symptom burden score, this form's own. It is not a published or
  validated scale, and it does not diagnose MCAS
- **Range**: 0-40: the sum of 20 symptom severities (0-3 each), capped at 40
- **Categories**: 0-10 Minimal, 11-20 Mild, 21-30 Moderate, 31-40 Severe symptom burden
- **Incomplete**: no category is given while unanswered symptoms could change "Minimal";
  see [`spec/`](spec/index.md) §3

## Steps

| #   | Step                      |
| --- | ------------------------- |
| 1   | Demographics              |
| 2   | Symptom Overview          |
| 3   | Dermatological Symptoms   |
| 4   | Gastrointestinal Symptoms |
| 5   | Cardiovascular Symptoms   |
| 6   | Respiratory Symptoms      |
| 7   | Neurological Symptoms     |
| 8   | Triggers & Patterns       |
| 9   | Laboratory Results        |
| 10  | Current Treatment         |

## Directory structure

```
mast-cell-activation-syndrome-assessment/
  front-end-with-svelte/
  front-end-with-svelte/
  back-end-with-axum/
```

## Technology

See [root index.md](../index.md) for technology stacks.
