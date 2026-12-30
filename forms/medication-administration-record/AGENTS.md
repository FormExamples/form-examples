# Inpatient Medication Administration Record (MAR) Safety Check — Agent Instructions

Single-page clinical assessment form `medication-administration-record`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `medication_administration_record`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/medication-administration-record/`

## Verification

- `bin/test-form medication-administration-record`
- `bin/test-personas medication-administration-record`
- `bin/test-engine-parity medication-administration-record`
- `bin/test-engine-coverage --check-baseline medication-administration-record`
- `bin/test-blank-assessment medication-administration-record`
- `bin/test-engine-sql-values medication-administration-record`
