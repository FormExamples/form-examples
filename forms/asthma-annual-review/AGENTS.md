# Asthma Annual Review — Agent Instructions

Single-page clinical assessment form `asthma-annual-review`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `asthma_annual_review`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/asthma-annual-review/`

## Verification

- `bin/test-form asthma-annual-review`
- `bin/test-personas asthma-annual-review`
- `bin/test-engine-parity asthma-annual-review`
- `bin/test-engine-coverage --check-baseline asthma-annual-review`
- `bin/test-blank-assessment asthma-annual-review`
- `bin/test-engine-sql-values asthma-annual-review`
