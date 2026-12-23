---
name: mast-cell-activation-syndrome-assessment-skill
description: "Explains what the Mast Cell Activation Syndrome (MCAS) Assessment form measures, its scoring instrument and categories, and how to read its example/persona fixtures. Use when a user asks what this form does, how its score or grade is computed, or wants a worked example for it. For cross-form concepts shared across the monorepo, use form-examples-skill instead."
---

# Mast Cell Activation Syndrome (MCAS) Assessment

MCAS symptom evaluation across dermatological, gastrointestinal, cardiovascular, respiratory, and neurological systems with trigger identification.

This skill is the end-user-facing guide to this specific form; for cross-form concepts and terminology shared across the monorepo, use `form-examples-skill`. For implementation work on this form's code, use `mast-cell-activation-syndrome-assessment-maintainer-skill` instead.

## Scoring system

- **Instrument**: symptom burden score, this form's own. It is not a published or
  validated scale, and it does not diagnose MCAS
- **Range**: 0-40: the sum of 20 symptom severities (0-3 each), capped at 40
- **Categories**: 0-10 Minimal, 11-20 Mild, 21-30 Moderate, 31-40 Severe symptom burden
- **Unanswered symptoms**: see [`spec/`](spec/index.md) §3
- **Engine files**: `types.ts`, `symptom-grader.ts`, `flagged-issues.ts`, `utils.ts`
- **Test file**: `symptom-grader.test.ts`

## Worked examples

- [`../../examples/personas.json`](../../examples/personas.json) — hand-authored realistic scenarios with the engine's exact expected output for each one.
- [`../../examples/assessment.json`](../../examples/assessment.json) — a type-defaulted example of the form's data shape (blank/typed, not a realistic scenario).

## Learn more

- [`../../index.md`](../../index.md) — full form description and scoring details.
- [`../../spec/index.md`](../../spec/index.md) — the living domain spec (the behavioural contract this form's code must satisfy).
- [`../../doc/`](../../doc/) — clinical/regulatory reference documentation this form is based on.
