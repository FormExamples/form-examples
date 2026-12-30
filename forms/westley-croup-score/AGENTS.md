# Westley Croup Severity Score — Agent Instructions

Single-page clinical assessment form `westley-croup-score`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `westley_croup_score`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/westley-croup-score/`

## Verification

- `bin/test-form westley-croup-score`
- `bin/test-personas westley-croup-score`
- `bin/test-engine-parity westley-croup-score`
- `bin/test-engine-coverage --check-baseline westley-croup-score`
- `bin/test-blank-assessment westley-croup-score`
- `bin/test-engine-sql-values westley-croup-score`
