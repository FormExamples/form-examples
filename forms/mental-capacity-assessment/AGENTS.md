# Mental Capacity Assessment (MCA 2005) — Agent Instructions

Single-page clinical assessment form `mental-capacity-assessment`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `mental_capacity_assessment`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/mental-capacity-assessment/`

## Verification

- `bin/test-form mental-capacity-assessment`
- `bin/test-personas mental-capacity-assessment`
- `bin/test-engine-parity mental-capacity-assessment`
- `bin/test-engine-coverage --check-baseline mental-capacity-assessment`
- `bin/test-blank-assessment mental-capacity-assessment`
- `bin/test-engine-sql-values mental-capacity-assessment`
