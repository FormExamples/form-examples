---
name: dental-assessment-skill
description: "Explains what the Dental Assessment form measures, its scoring instrument and categories, and how to read its example/persona fixtures. Use when a user asks what this form does, how its score or grade is computed, or wants a worked example for it. For cross-form concepts shared across the monorepo, use form-examples-skill instead."
---

# Dental Assessment

Oral health evaluation using the DMFT (Decayed, Missing, Filled Teeth) Index with periodontal and radiographic assessment.

This skill is the end-user-facing guide to this specific form; for cross-form concepts and terminology shared across the monorepo, use `form-examples-skill`. For implementation work on this form's code, use `dental-assessment-maintainer-skill` instead.

## Scoring system

- **Instrument**: DMFT (Decayed, Missing, Filled Teeth) Index
- **Range**: 0-28 (permanent teeth, third molars excluded)
- **Counts**:
  - D: Number of decayed teeth
  - M: Number of teeth missing because of caries
  - F: Number of filled teeth
  - Total DMFT: Sum of D + M + F
- **Caries-experience groups**: caries-free 0, very low 1-5, low 6-10, moderate
  11-15, high 16-20, very high 21-28. These are this form's own. The WHO levels
  apply to the mean DMFT of a population, not to one patient. DMFT measures past
  and present caries, not the risk of new caries
- **Engine files**: `types.ts`, `dmft-grader.ts`, `flagged-issues.ts`, `utils.ts`
- **Test file**: `dmft-grader.test.ts`

## Worked examples

- [`../../examples/personas.json`](../../examples/personas.json) — hand-authored realistic scenarios with the engine's exact expected output for each one.
- [`../../examples/assessment.json`](../../examples/assessment.json) — a type-defaulted example of the form's data shape (blank/typed, not a realistic scenario).

## Learn more

- [`../../index.md`](../../index.md) — full form description and scoring details.
- [`../../spec/index.md`](../../spec/index.md) — the living domain spec (the behavioural contract this form's code must satisfy).
- [`../../doc/`](../../doc/) — clinical/regulatory reference documentation this form is based on.
