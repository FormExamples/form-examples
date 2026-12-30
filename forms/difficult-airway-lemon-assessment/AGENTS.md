# LEMON & Mallampati Difficult Airway Assessment — Agent Instructions

Single-page clinical assessment form `difficult-airway-lemon-assessment`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `difficult_airway_lemon_assessment`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/difficult-airway-lemon-assessment/`

## Verification

- `bin/test-form difficult-airway-lemon-assessment`
- `bin/test-personas difficult-airway-lemon-assessment`
- `bin/test-engine-parity difficult-airway-lemon-assessment`
- `bin/test-engine-coverage --check-baseline difficult-airway-lemon-assessment`
- `bin/test-blank-assessment difficult-airway-lemon-assessment`
- `bin/test-engine-sql-values difficult-airway-lemon-assessment`
