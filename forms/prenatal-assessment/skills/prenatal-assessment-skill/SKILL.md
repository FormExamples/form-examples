---
name: prenatal-assessment-skill
description: "Explains what the Prenatal Assessment form measures, its scoring instrument and categories, and how to read its example/persona fixtures. Use when a user asks what this form does, how its score or grade is computed, or wants a worked example for it. For cross-form concepts shared across the monorepo, use form-examples-skill instead."
---

# Prenatal Assessment

Antenatal evaluation covering pregnancy details, obstetric history, vital signs, laboratory results, and mental health screening with risk stratification.

This skill is the end-user-facing guide to this specific form; for cross-form concepts and terminology shared across the monorepo, use `form-examples-skill`. For implementation work on this form's code, use `prenatal-assessment-maintainer-skill` instead.

## Scoring system

- **Instrument**: Risk Stratification
- **Bands** are Low (0–2), Moderate (3–5), High (6–9) and Very high (10 or more).
- The example withholds Low when required answers are missing. Moderate and High
  are provisional until those answers are recorded.
- **Engine files**: `types.ts`, `risk-grader.ts`, `risk-rules.ts`, `flagged-issues.ts`, `utils.ts`
- **Test file**: `risk-grader.test.ts`

## Worked examples

- [`../../examples/personas.json`](../../examples/personas.json) — hand-authored realistic scenarios with the engine's exact expected output for each one.
- [`../../examples/assessment.json`](../../examples/assessment.json) — a type-defaulted example of the form's data shape (blank/typed, not a realistic scenario).

## Learn more

- [`../../index.md`](../../index.md) — full form description and scoring details.
- [`../../spec/index.md`](../../spec/index.md) — the living domain spec (the behavioural contract this form's code must satisfy).
- [`../../doc/`](../../doc/) — clinical/regulatory reference documentation this form is based on.
