# US FMLA Medical Certification — Family Member (Form WH-380-F) — Agent Instructions

Single-page clinical assessment form `united-states-fmla-family-care-certification-wh-380-f`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `united_states_fmla_family_care_certification_wh_380_f`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/united-states-fmla-family-care-certification-wh-380-f/`

## Verification

- `bin/test-form united-states-fmla-family-care-certification-wh-380-f`
- `bin/test-personas united-states-fmla-family-care-certification-wh-380-f`
- `bin/test-engine-parity united-states-fmla-family-care-certification-wh-380-f`
- `bin/test-engine-coverage --check-baseline united-states-fmla-family-care-certification-wh-380-f`
- `bin/test-blank-assessment united-states-fmla-family-care-certification-wh-380-f`
- `bin/test-engine-sql-values united-states-fmla-family-care-certification-wh-380-f`
