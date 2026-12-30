# Geriatric Depression Scale — Short Form (GDS-15) — Agent Instructions

Single-page clinical assessment form `geriatric-depression-scale-15`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `geriatric_depression_scale_15`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/geriatric-depression-scale-15/`

## Verification

- `bin/test-form geriatric-depression-scale-15`
- `bin/test-personas geriatric-depression-scale-15`
- `bin/test-engine-parity geriatric-depression-scale-15`
- `bin/test-engine-coverage --check-baseline geriatric-depression-scale-15`
- `bin/test-blank-assessment geriatric-depression-scale-15`
- `bin/test-engine-sql-values geriatric-depression-scale-15`
