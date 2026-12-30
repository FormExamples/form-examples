# Pregnancy Ultrasound Test Result — Agent Instructions

Single-page clinical assessment form `pregnancy-ultrasound-test-result`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `pregnancy_ultrasound_test_result`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/pregnancy-ultrasound-test-result/`

## Verification

- `bin/test-form pregnancy-ultrasound-test-result`
- `bin/test-personas pregnancy-ultrasound-test-result`
- `bin/test-engine-parity pregnancy-ultrasound-test-result`
- `bin/test-engine-coverage --check-baseline pregnancy-ultrasound-test-result`
- `bin/test-blank-assessment pregnancy-ultrasound-test-result`
- `bin/test-engine-sql-values pregnancy-ultrasound-test-result`
