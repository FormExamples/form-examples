---
name: waist-to-height-and-waist-to-hip-ratio-calculator-skill
description: "Explains what the Waist-to-Height Ratio (NICE NG246) & Waist-to-Hip Ratio Calculator form measures, its scoring instrument and categories, and how to read its example/persona fixtures. Use when a user asks what this form does, how its score or grade is computed, or wants a worked example for it. For cross-form concepts shared across the monorepo, use form-examples-skill instead."
---

# Waist-to-Height Ratio (NICE NG246) & Waist-to-Hip Ratio Calculator

Public-domain anthropometric screening calculator implementing NICE Guideline NG246 (2025 / CG189) Waist-to-Height Ratio and WHO Waist-to-Hip Ratio.

This skill is the end-user-facing guide to this specific form; for cross-form concepts and terminology shared across the monorepo, use `form-examples-skill`. For implementation work on this form's code, use `waist-to-height-and-waist-to-hip-ratio-calculator-maintainer-skill` instead.

## Scoring

See [`../../index.md`](../../index.md) and [`../../spec/index.md`](../../spec/index.md) for the scoring instrument, ranges, and categories this form uses.

## Worked examples

- [`../../examples/personas.json`](../../examples/personas.json) — hand-authored realistic scenarios with the engine's exact expected output for each one.
- [`../../examples/assessment.json`](../../examples/assessment.json) — a type-defaulted example of the form's data shape (blank/typed, not a realistic scenario).

## Learn more

- [`../../index.md`](../../index.md) — full form description and scoring details.
- [`../../spec/index.md`](../../spec/index.md) — the living domain spec (the behavioural contract this form's code must satisfy).
- [`../../doc/`](../../doc/) — clinical/regulatory reference documentation this form is based on.
