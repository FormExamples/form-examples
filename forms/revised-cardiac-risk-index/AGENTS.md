# Revised Cardiac Risk Index (Lee RCRI) — Agent Instructions

Single-page clinical assessment form `revised-cardiac-risk-index`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `revised_cardiac_risk_index`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/revised-cardiac-risk-index/`

## Verification

- `bin/test-form revised-cardiac-risk-index`
- `bin/test-personas revised-cardiac-risk-index`
- `bin/test-engine-parity revised-cardiac-risk-index`
- `bin/test-engine-coverage --check-baseline revised-cardiac-risk-index`
- `bin/test-blank-assessment revised-cardiac-risk-index`
- `bin/test-engine-sql-values revised-cardiac-risk-index`
