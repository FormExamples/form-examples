# Blood Transfusion Administration Record — Agent Instructions

Single-page clinical assessment form `blood-transfusion-administration-record`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `blood_transfusion_administration_record`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/blood-transfusion-administration-record/`

## Verification

- `bin/test-form blood-transfusion-administration-record`
- `bin/test-personas blood-transfusion-administration-record`
- `bin/test-engine-parity blood-transfusion-administration-record`
- `bin/test-engine-coverage --check-baseline blood-transfusion-administration-record`
- `bin/test-blank-assessment blood-transfusion-administration-record`
- `bin/test-engine-sql-values blood-transfusion-administration-record`
