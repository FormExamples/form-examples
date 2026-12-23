---
name: attention-deficit-assessment-skill
description: "Explains what the Attention Deficit Assessment form measures, its scoring instrument and categories, and how to read its example/persona fixtures. Use when a user asks what this form does, how its score or grade is computed, or wants a worked example for it. For cross-form concepts shared across the monorepo, use form-examples-skill instead."
---

# Attention Deficit Assessment

ADHD screening using the ASRS (Adult ADHD Self-Report Scale) v1.1 screener.

This skill is the end-user-facing guide to this specific form; for cross-form concepts and terminology shared across the monorepo, use `form-examples-skill`. For implementation work on this form's code, use `attention-deficit-assessment-maintainer-skill` instead.

## Scoring system

- **Instrument**: ASRS Screener (Adult ADHD Self-Report Scale v1.1)
- **Range**: Part A (6 questions, screener) + Part B (12 questions, supplemental)
- **Categories**: 4 or more Part A answers in the darkly shaded range = symptoms highly consistent with adult ADHD; 0 to 3 = screen negative. Totals and subscores have no published cut-off and do not change the result
- **Engine files**: `types.ts`, `asrs-grader.ts`, `asrs-rules.ts`, `flagged-issues.ts`, `utils.ts`
- **Test file**: `asrs-grader.test.ts`

## Worked examples

- [`../../examples/personas.json`](../../examples/personas.json) — hand-authored realistic scenarios with the engine's exact expected output for each one.
- [`../../examples/assessment.json`](../../examples/assessment.json) — a type-defaulted example of the form's data shape (blank/typed, not a realistic scenario).

## Learn more

- [`../../index.md`](../../index.md) — full form description and scoring details.
- [`../../spec/index.md`](../../spec/index.md) — the living domain spec (the behavioural contract this form's code must satisfy).
- [`../../doc/`](../../doc/) — clinical/regulatory reference documentation this form is based on.
