---
name: heart-health-check-skill
description: "Explains what the Heart Health Check form measures, its scoring instrument and categories, and how to read its example/persona fixtures. Use when a user asks what this form does, how its score or grade is computed, or wants a worked example for it. For cross-form concepts shared across the monorepo, use form-examples-skill instead."
---

# Heart Health Check

NHS Heart Health Check: a structured record of cardiovascular risk factors and the QRISK3 inputs, with clinical findings and safety flags. It does not calculate a 10-year risk or a heart age; the QRISK3 calculator is at <https://qrisk.org>.

This skill is the end-user-facing guide to this specific form; for cross-form concepts and terminology shared across the monorepo, use `form-examples-skill`. For implementation work on this form's code, use `heart-health-check-maintainer-skill` instead.

## Scoring system

- **Instrument**: none calculated. The NHS Health Check uses QRISK3, which is licensed software of ClinRisk Ltd. The form holds no QRISK3 coefficients and no substitute formula.
- **Withheld**: the 10-year risk percentage, the risk category, and the heart age. The form gives no statin advice.
- **Input status**: inputs complete, incomplete, or QRISK3 not valid (age outside 25–84)
- **Findings and flags**: based on the recorded answers alone
- Do not add QRISK3 coefficients or a substitute formula
- **Engine files**: `types.ts`, `qrisk3-inputs.ts`, `risk-grader.ts`, `risk-rules.ts`, `flagged-issues.ts`, `utils.ts`

## Worked examples

- [`../../examples/personas.json`](../../examples/personas.json) — hand-authored realistic scenarios with the engine's exact expected output for each one.
- [`../../examples/assessment.json`](../../examples/assessment.json) — a type-defaulted example of the form's data shape (blank/typed, not a realistic scenario).

## Learn more

- [`../../index.md`](../../index.md) — full form description and scoring details.
- [`../../spec/index.md`](../../spec/index.md) — the living domain spec (the behavioural contract this form's code must satisfy).
- [`../../doc/`](../../doc/) — clinical/regulatory reference documentation this form is based on.
