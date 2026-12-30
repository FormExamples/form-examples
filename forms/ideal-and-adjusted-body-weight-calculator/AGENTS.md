# Ideal Body Weight (Devine), Adjusted BW & ARDS Tidal Volume Calculator — Agent Instructions

Single-page clinical assessment form `ideal-and-adjusted-body-weight-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `ideal_and_adjusted_body_weight_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/ideal-and-adjusted-body-weight-calculator/`

## Verification

- `bin/test-form ideal-and-adjusted-body-weight-calculator`
- `bin/test-personas ideal-and-adjusted-body-weight-calculator`
- `bin/test-engine-parity ideal-and-adjusted-body-weight-calculator`
- `bin/test-engine-coverage --check-baseline ideal-and-adjusted-body-weight-calculator`
- `bin/test-blank-assessment ideal-and-adjusted-body-weight-calculator`
- `bin/test-engine-sql-values ideal-and-adjusted-body-weight-calculator`
