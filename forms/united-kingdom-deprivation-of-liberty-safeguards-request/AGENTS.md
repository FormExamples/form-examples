# UK Deprivation of Liberty Safeguards (DoLS Form 1) Request — Agent Instructions

Single-page clinical assessment form `united-kingdom-deprivation-of-liberty-safeguards-request`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `united_kingdom_deprivation_of_liberty_safeguards_request`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/united-kingdom-deprivation-of-liberty-safeguards-request/`

## Verification

- `bin/test-form united-kingdom-deprivation-of-liberty-safeguards-request`
- `bin/test-personas united-kingdom-deprivation-of-liberty-safeguards-request`
- `bin/test-engine-parity united-kingdom-deprivation-of-liberty-safeguards-request`
- `bin/test-engine-coverage --check-baseline united-kingdom-deprivation-of-liberty-safeguards-request`
- `bin/test-blank-assessment united-kingdom-deprivation-of-liberty-safeguards-request`
- `bin/test-engine-sql-values united-kingdom-deprivation-of-liberty-safeguards-request`
