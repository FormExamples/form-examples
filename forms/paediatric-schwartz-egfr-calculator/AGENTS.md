# Paediatric eGFR Calculator (Bedside Schwartz Equation) — Agent Instructions

Single-page clinical assessment form `paediatric-schwartz-egfr-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `paediatric_schwartz_egfr_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/paediatric-schwartz-egfr-calculator/`

## Verification

- `bin/test-form paediatric-schwartz-egfr-calculator`
- `bin/test-personas paediatric-schwartz-egfr-calculator`
- `bin/test-engine-parity paediatric-schwartz-egfr-calculator`
- `bin/test-engine-coverage --check-baseline paediatric-schwartz-egfr-calculator`
- `bin/test-blank-assessment paediatric-schwartz-egfr-calculator`
- `bin/test-engine-sql-values paediatric-schwartz-egfr-calculator`
