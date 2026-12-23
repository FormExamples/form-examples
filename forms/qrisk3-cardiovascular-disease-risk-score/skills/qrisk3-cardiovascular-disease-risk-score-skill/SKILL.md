---
name: qrisk3-cardiovascular-disease-risk-score-skill
description: "Explains what the QRISK3 Cardiovascular Disease Risk Score form measures, its scoring instrument and categories, and how to read its example/persona fixtures. Use when a user asks what this form does, how its score or grade is computed, or wants a worked example for it. For cross-form concepts shared across the monorepo, use form-examples-skill instead."
---

# QRISK3 Cardiovascular Disease Risk Score

A record of the inputs of **QRISK3**, the calculator that estimates an adult's **10-year risk of a first cardiovascular disease (CVD) event** — coronary heart disease, stroke, or transient ischaemic attack. The form collects demographic, lifestyle, comorbidity, and measurement inputs on a single continuous single-page wizard, checks that QRISK3 is valid for the patient, lists what is missing, and raises safety flags.

This skill is the end-user-facing guide to this specific form; for cross-form concepts and terminology shared across the monorepo, use `form-examples-skill`. For implementation work on this form's code, use `qrisk3-cardiovascular-disease-risk-score-maintainer-skill` instead.

## Scoring engine

- **Input shape:** `Qrisk3Assessment` TypeScript type — the model inputs
  (demographics, lifestyle, cardiometabolic, history, medication) plus context,
  identification, and eligibility fields.
- **Output shape:** see spec §6. `tenYearRiskPercent`, `heartAge`, and
  `linearPredictor` are always `null`; `riskBand` is always `''`.
- **Engine files:** `types.ts`, `utils.ts`, `qrisk3-inputs.ts` (the list of inputs),
  `qrisk3-eligibility.ts` (eligibility and missing items), `qrisk3-grader.ts`,
  `flagged-issues.ts`.
- **Tests:** `qrisk3-grader.test.ts` — the withheld result, no statin advice,
  completeness, and the eligibility guards (age 24/25/84/85, established CVD, FH).

## Worked examples

- [`../../examples/personas.json`](../../examples/personas.json) — hand-authored realistic scenarios with the engine's exact expected output for each one.
- [`../../examples/assessment.json`](../../examples/assessment.json) — a type-defaulted example of the form's data shape (blank/typed, not a realistic scenario).

## Learn more

- [`../../index.md`](../../index.md) — full form description and scoring details.
- [`../../spec/index.md`](../../spec/index.md) — the living domain spec (the behavioural contract this form's code must satisfy).
- [`../../doc/`](../../doc/) — clinical/regulatory reference documentation this form is based on.
