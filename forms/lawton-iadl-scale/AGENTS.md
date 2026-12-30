# Lawton-Brody Instrumental Activities of Daily Living (IADL) Scale — Agent Instructions

Single-page clinical assessment form `lawton-iadl-scale`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `lawton_iadl_scale`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/lawton-iadl-scale/`

## Verification

- `bin/test-form lawton-iadl-scale`
- `bin/test-personas lawton-iadl-scale`
- `bin/test-engine-parity lawton-iadl-scale`
- `bin/test-engine-coverage --check-baseline lawton-iadl-scale`
- `bin/test-blank-assessment lawton-iadl-scale`
- `bin/test-engine-sql-values lawton-iadl-scale`
