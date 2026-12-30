# United States ADA Workplace Accommodation Request — Agent Instructions

Single-page clinical assessment form `united-states-ada-workplace-accommodation-request`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `united_states_ada_workplace_accommodation_request`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/united-states-ada-workplace-accommodation-request/`

## Verification

- `bin/test-form united-states-ada-workplace-accommodation-request`
- `bin/test-personas united-states-ada-workplace-accommodation-request`
- `bin/test-engine-parity united-states-ada-workplace-accommodation-request`
- `bin/test-engine-coverage --check-baseline united-states-ada-workplace-accommodation-request`
- `bin/test-blank-assessment united-states-ada-workplace-accommodation-request`
- `bin/test-engine-sql-values united-states-ada-workplace-accommodation-request`
