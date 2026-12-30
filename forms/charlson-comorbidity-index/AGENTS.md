# Charlson Comorbidity Index (Age-Adjusted CCI) — Agent Instructions

Single-page clinical assessment form `charlson-comorbidity-index`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `charlson_comorbidity_index`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/charlson-comorbidity-index/`

## Verification

- `bin/test-form charlson-comorbidity-index`
- `bin/test-personas charlson-comorbidity-index`
- `bin/test-engine-parity charlson-comorbidity-index`
- `bin/test-engine-coverage --check-baseline charlson-comorbidity-index`
- `bin/test-blank-assessment charlson-comorbidity-index`
- `bin/test-engine-sql-values charlson-comorbidity-index`
