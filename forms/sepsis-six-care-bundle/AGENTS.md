# Sepsis Six 1-Hour Care Bundle — Agent Instructions

Single-page clinical assessment form `sepsis-six-care-bundle`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `sepsis_six_care_bundle`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/sepsis-six-care-bundle/`

## Verification

- `bin/test-form sepsis-six-care-bundle`
- `bin/test-personas sepsis-six-care-bundle`
- `bin/test-engine-parity sepsis-six-care-bundle`
- `bin/test-engine-coverage --check-baseline sepsis-six-care-bundle`
- `bin/test-blank-assessment sepsis-six-care-bundle`
- `bin/test-engine-sql-values sepsis-six-care-bundle`
