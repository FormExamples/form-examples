# Paediatric Weight-Based Dose & Liquid Volume Calculator — Agent Instructions

Single-page clinical assessment form `paediatric-weight-based-dose-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `paediatric_weight_based_dose_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/paediatric-weight-based-dose-calculator/`

## Verification

- `bin/test-form paediatric-weight-based-dose-calculator`
- `bin/test-personas paediatric-weight-based-dose-calculator`
- `bin/test-engine-parity paediatric-weight-based-dose-calculator`
- `bin/test-engine-coverage --check-baseline paediatric-weight-based-dose-calculator`
- `bin/test-blank-assessment paediatric-weight-based-dose-calculator`
- `bin/test-engine-sql-values paediatric-weight-based-dose-calculator`
