# Pressure Ulcer Staging (NPIAP/EPUAP) & PUSH 3.0 Tool — Agent Instructions

Single-page clinical assessment form `pressure-ulcer-staging-and-push-tool`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `pressure_ulcer_staging_and_push_tool`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/pressure-ulcer-staging-and-push-tool/`

## Verification

- `bin/test-form pressure-ulcer-staging-and-push-tool`
- `bin/test-personas pressure-ulcer-staging-and-push-tool`
- `bin/test-engine-parity pressure-ulcer-staging-and-push-tool`
- `bin/test-engine-coverage --check-baseline pressure-ulcer-staging-and-push-tool`
- `bin/test-blank-assessment pressure-ulcer-staging-and-push-tool`
- `bin/test-engine-sql-values pressure-ulcer-staging-and-push-tool`
