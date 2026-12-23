---
name: systematic-coronary-risk-evaluation-2-diabetes-skill
description: "Explains what the SCORE2-Diabetes form measures, its scoring instrument and categories, and how to read its example/persona fixtures. Use when a user asks what this form does, how its score or grade is computed, or wants a worked example for it. For cross-form concepts shared across the monorepo, use form-examples-skill instead."
---

# SCORE2-Diabetes

SCORE2-Diabetes estimates the 10-year risk of fatal and non-fatal cardiovascular disease in people with type 2 diabetes, aged 40-79, who have no cardiovascular disease. It extends SCORE2 with age at diagnosis, HbA1c, and eGFR, and is recalibrated to four European risk regions. Reference: <https://doi.org/10.1093/eurheartj/ehad260>.

This skill is the end-user-facing guide to this specific form; for cross-form concepts and terminology shared across the monorepo, use `form-examples-skill`. For implementation work on this form's code, use `systematic-coronary-risk-evaluation-2-diabetes-maintainer-skill` instead.

## Scoring system

- **Instrument**: SCORE2-Diabetes (Eur Heart J 2023;44:2544-2556), with the published coefficients
- **Range**: 10-year risk of fatal and non-fatal cardiovascular disease as a percentage (0.0-100.0%)
- **Categories** (ESC 2023 guideline on cardiovascular disease in diabetes; the same at every age):
  - Low: < 5 %
  - Moderate: 5 - < 10 %
  - High: 10 - < 20 %
  - Very high: ≥ 20 %, or established cardiovascular disease, or severe target-organ damage
- **Withheld**: no percentage while an input is unanswered or when the score does not apply
- **Engine files**: `types.ts`, `score2-diabetes.ts` (the equation and categories), `risk-grader.ts`, `risk-rules.ts` (findings), `flagged-issues.ts`, `utils.ts`
- **Test file**: `risk-grader.test.ts`

## Worked examples

- [`../../examples/personas.json`](../../examples/personas.json) — hand-authored realistic scenarios with the engine's exact expected output for each one.
- [`../../examples/assessment.json`](../../examples/assessment.json) — a type-defaulted example of the form's data shape (blank/typed, not a realistic scenario).

## Learn more

- [`../../index.md`](../../index.md) — full form description and scoring details.
- [`../../spec/index.md`](../../spec/index.md) — the living domain spec (the behavioural contract this form's code must satisfy).
- [`../../doc/`](../../doc/) — clinical/regulatory reference documentation this form is based on.
