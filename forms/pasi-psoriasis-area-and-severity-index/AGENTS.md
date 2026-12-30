# PASI — Psoriasis Area and Severity Index — Agent Instructions

Single-page clinical assessment form `pasi-psoriasis-area-and-severity-index`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `pasi_psoriasis_area_and_severity_index`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/pasi-psoriasis-area-and-severity-index/`

## Verification

- `bin/test-form pasi-psoriasis-area-and-severity-index`
- `bin/test-personas pasi-psoriasis-area-and-severity-index`
- `bin/test-engine-parity pasi-psoriasis-area-and-severity-index`
- `bin/test-engine-coverage --check-baseline pasi-psoriasis-area-and-severity-index`
- `bin/test-blank-assessment pasi-psoriasis-area-and-severity-index`
- `bin/test-engine-sql-values pasi-psoriasis-area-and-severity-index`
