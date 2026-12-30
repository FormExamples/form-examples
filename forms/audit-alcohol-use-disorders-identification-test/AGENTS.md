# WHO AUDIT — Alcohol Use Disorders Identification Test — Agent Instructions

Single-page clinical assessment form `audit-alcohol-use-disorders-identification-test`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `audit_alcohol_use_disorders_identification_test`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/audit-alcohol-use-disorders-identification-test/`

## Verification

- `bin/test-form audit-alcohol-use-disorders-identification-test`
- `bin/test-personas audit-alcohol-use-disorders-identification-test`
- `bin/test-engine-parity audit-alcohol-use-disorders-identification-test`
- `bin/test-engine-coverage --check-baseline audit-alcohol-use-disorders-identification-test`
- `bin/test-blank-assessment audit-alcohol-use-disorders-identification-test`
- `bin/test-engine-sql-values audit-alcohol-use-disorders-identification-test`
