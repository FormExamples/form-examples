# FIB-4 Index for Liver Fibrosis — Agent Instructions

Single-page clinical assessment form `fib-4-index-for-liver-fibrosis`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `fib_4_index_for_liver_fibrosis`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/fib-4-index-for-liver-fibrosis/`

## Verification

- `bin/test-form fib-4-index-for-liver-fibrosis`
- `bin/test-personas fib-4-index-for-liver-fibrosis`
- `bin/test-engine-parity fib-4-index-for-liver-fibrosis`
- `bin/test-engine-coverage --check-baseline fib-4-index-for-liver-fibrosis`
- `bin/test-blank-assessment fib-4-index-for-liver-fibrosis`
- `bin/test-engine-sql-values fib-4-index-for-liver-fibrosis`
