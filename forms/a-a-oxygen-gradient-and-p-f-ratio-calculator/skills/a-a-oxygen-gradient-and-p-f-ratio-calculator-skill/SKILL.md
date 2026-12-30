---
name: a-a-oxygen-gradient-and-p-f-ratio-calculator-skill
description: "Explains what the A-a Oxygen Gradient & PaO₂/FiO₂ (P/F) Ratio Calculator form measures, its scoring instrument and categories, and how to read its example/persona fixtures. Use when a user asks what this form does, how its score or grade is computed, or wants a worked example for it. For cross-form concepts shared across the monorepo, use form-examples-skill instead."
---

# A-a Oxygen Gradient & PaO₂/FiO₂ (P/F) Ratio Calculator

Public-domain respiratory physiology calculator implementing the sea-level Alveolar Gas Equation (A-a O2 gradient) and Berlin ARDS PaO2/FiO2 severity stratification.

This skill is the end-user-facing guide to this specific form; for cross-form concepts and terminology shared across the monorepo, use `form-examples-skill`. For implementation work on this form's code, use `a-a-oxygen-gradient-and-p-f-ratio-calculator-maintainer-skill` instead.

## Scoring

See [`../../index.md`](../../index.md) and [`../../spec/index.md`](../../spec/index.md) for the scoring instrument, ranges, and categories this form uses.

## Worked examples

- [`../../examples/personas.json`](../../examples/personas.json) — hand-authored realistic scenarios with the engine's exact expected output for each one.
- [`../../examples/assessment.json`](../../examples/assessment.json) — a type-defaulted example of the form's data shape (blank/typed, not a realistic scenario).

## Learn more

- [`../../index.md`](../../index.md) — full form description and scoring details.
- [`../../spec/index.md`](../../spec/index.md) — the living domain spec (the behavioural contract this form's code must satisfy).
- [`../../doc/`](../../doc/) — clinical/regulatory reference documentation this form is based on.
