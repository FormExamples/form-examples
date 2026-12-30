# GAD-7 Generalized Anxiety Disorder Scale — Agent Instructions

Single-page clinical assessment form `gad-7-anxiety-scale`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `gad_7_anxiety_scale`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/gad-7-anxiety-scale/`

## Verification

- `bin/test-form gad-7-anxiety-scale`
- `bin/test-personas gad-7-anxiety-scale`
- `bin/test-engine-parity gad-7-anxiety-scale`
- `bin/test-engine-coverage --check-baseline gad-7-anxiety-scale`
- `bin/test-blank-assessment gad-7-anxiety-scale`
- `bin/test-engine-sql-values gad-7-anxiety-scale`
