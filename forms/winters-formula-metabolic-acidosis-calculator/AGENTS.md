# Winter's Formula Calculator for Metabolic Acidosis — Agent Instructions

Single-page clinical assessment form `winters-formula-metabolic-acidosis-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `winters_formula_metabolic_acidosis_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/winters-formula-metabolic-acidosis-calculator/`

## Verification

- `bin/test-form winters-formula-metabolic-acidosis-calculator`
- `bin/test-personas winters-formula-metabolic-acidosis-calculator`
- `bin/test-engine-parity winters-formula-metabolic-acidosis-calculator`
- `bin/test-engine-coverage --check-baseline winters-formula-metabolic-acidosis-calculator`
- `bin/test-blank-assessment winters-formula-metabolic-acidosis-calculator`
- `bin/test-engine-sql-values winters-formula-metabolic-acidosis-calculator`
