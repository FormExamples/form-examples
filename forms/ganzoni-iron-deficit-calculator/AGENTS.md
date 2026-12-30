# Ganzoni Formula IV Iron Deficit Calculator — Agent Instructions

Single-page clinical assessment form `ganzoni-iron-deficit-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `ganzoni_iron_deficit_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/ganzoni-iron-deficit-calculator/`

## Verification

- `bin/test-form ganzoni-iron-deficit-calculator`
- `bin/test-personas ganzoni-iron-deficit-calculator`
- `bin/test-engine-parity ganzoni-iron-deficit-calculator`
- `bin/test-engine-coverage --check-baseline ganzoni-iron-deficit-calculator`
- `bin/test-blank-assessment ganzoni-iron-deficit-calculator`
- `bin/test-engine-sql-values ganzoni-iron-deficit-calculator`
