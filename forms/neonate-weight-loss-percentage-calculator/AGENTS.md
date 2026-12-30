# Newborn Postnatal Weight-Loss Percentage Calculator — Agent Instructions

Single-page clinical assessment form `neonate-weight-loss-percentage-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `neonate_weight_loss_percentage_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/neonate-weight-loss-percentage-calculator/`

## Verification

- `bin/test-form neonate-weight-loss-percentage-calculator`
- `bin/test-personas neonate-weight-loss-percentage-calculator`
- `bin/test-engine-parity neonate-weight-loss-percentage-calculator`
- `bin/test-engine-coverage --check-baseline neonate-weight-loss-percentage-calculator`
- `bin/test-blank-assessment neonate-weight-loss-percentage-calculator`
- `bin/test-engine-sql-values neonate-weight-loss-percentage-calculator`
