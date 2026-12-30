# United States FMLA Medical Certification (Form WH-380-E) — Agent Instructions

Single-page clinical assessment form `united-states-fmla-medical-certification-wh-380-e`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `united_states_fmla_medical_certification_wh_380_e`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/united-states-fmla-medical-certification-wh-380-e/`

## Verification

- `bin/test-form united-states-fmla-medical-certification-wh-380-e`
- `bin/test-personas united-states-fmla-medical-certification-wh-380-e`
- `bin/test-engine-parity united-states-fmla-medical-certification-wh-380-e`
- `bin/test-engine-coverage --check-baseline united-states-fmla-medical-certification-wh-380-e`
- `bin/test-blank-assessment united-states-fmla-medical-certification-wh-380-e`
- `bin/test-engine-sql-values united-states-fmla-medical-certification-wh-380-e`
