# HOMA-IR Insulin Resistance Calculator — Agent Instructions

Single-page clinical assessment form `homa-ir-insulin-resistance-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `homa_ir_insulin_resistance_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/homa-ir-insulin-resistance-calculator/`

## Verification

- `bin/test-form homa-ir-insulin-resistance-calculator`
- `bin/test-personas homa-ir-insulin-resistance-calculator`
- `bin/test-engine-parity homa-ir-insulin-resistance-calculator`
- `bin/test-engine-coverage --check-baseline homa-ir-insulin-resistance-calculator`
- `bin/test-blank-assessment homa-ir-insulin-resistance-calculator`
- `bin/test-engine-sql-values homa-ir-insulin-resistance-calculator`
