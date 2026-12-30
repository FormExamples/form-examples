# Diabetes Annual Review — Agent Instructions

Single-page clinical assessment form `diabetes-annual-review`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `diabetes_annual_review`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/diabetes-annual-review/`

## Verification

- `bin/test-form diabetes-annual-review`
- `bin/test-personas diabetes-annual-review`
- `bin/test-engine-parity diabetes-annual-review`
- `bin/test-engine-coverage --check-baseline diabetes-annual-review`
- `bin/test-blank-assessment diabetes-annual-review`
- `bin/test-engine-sql-values diabetes-annual-review`
