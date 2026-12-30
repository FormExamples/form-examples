# Endoscopy Test Result — Agent Instructions

Single-page clinical assessment form `endoscopy-test-result`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `endoscopy_test_result`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/endoscopy-test-result/`

## Verification

- `bin/test-form endoscopy-test-result`
- `bin/test-personas endoscopy-test-result`
- `bin/test-engine-parity endoscopy-test-result`
- `bin/test-engine-coverage --check-baseline endoscopy-test-result`
- `bin/test-blank-assessment endoscopy-test-result`
- `bin/test-engine-sql-values endoscopy-test-result`
