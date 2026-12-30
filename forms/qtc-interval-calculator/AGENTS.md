# QTc Interval Calculator (Fridericia & Bazett) — Agent Instructions

Single-page clinical assessment form `qtc-interval-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `qtc_interval_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/qtc-interval-calculator/`

## Verification

- `bin/test-form qtc-interval-calculator`
- `bin/test-personas qtc-interval-calculator`
- `bin/test-engine-parity qtc-interval-calculator`
- `bin/test-engine-coverage --check-baseline qtc-interval-calculator`
- `bin/test-blank-assessment qtc-interval-calculator`
- `bin/test-engine-sql-values qtc-interval-calculator`
