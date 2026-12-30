# United States POLST — Portable Medical Orders — Agent Instructions

Single-page clinical assessment form `united-states-polst-portable-medical-orders`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `united_states_polst_portable_medical_orders`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/united-states-polst-portable-medical-orders/`

## Verification

- `bin/test-form united-states-polst-portable-medical-orders`
- `bin/test-personas united-states-polst-portable-medical-orders`
- `bin/test-engine-parity united-states-polst-portable-medical-orders`
- `bin/test-engine-coverage --check-baseline united-states-polst-portable-medical-orders`
- `bin/test-blank-assessment united-states-polst-portable-medical-orders`
- `bin/test-engine-sql-values united-states-polst-portable-medical-orders`
