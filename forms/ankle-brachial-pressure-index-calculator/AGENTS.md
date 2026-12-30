# Ankle-Brachial Pressure Index (ABPI / ABI) Calculator — Agent Instructions

Single-page clinical assessment form `ankle-brachial-pressure-index-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `ankle_brachial_pressure_index_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/ankle-brachial-pressure-index-calculator/`

## Verification

- `bin/test-form ankle-brachial-pressure-index-calculator`
- `bin/test-personas ankle-brachial-pressure-index-calculator`
- `bin/test-engine-parity ankle-brachial-pressure-index-calculator`
- `bin/test-engine-coverage --check-baseline ankle-brachial-pressure-index-calculator`
- `bin/test-blank-assessment ankle-brachial-pressure-index-calculator`
- `bin/test-engine-sql-values ankle-brachial-pressure-index-calculator`
