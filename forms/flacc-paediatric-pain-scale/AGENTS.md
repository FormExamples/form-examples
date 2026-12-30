# FLACC Paediatric Pain Scale — Agent Instructions

Single-page clinical assessment form `flacc-paediatric-pain-scale`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `flacc_paediatric_pain_scale`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/flacc-paediatric-pain-scale/`

## Verification

- `bin/test-form flacc-paediatric-pain-scale`
- `bin/test-personas flacc-paediatric-pain-scale`
- `bin/test-engine-parity flacc-paediatric-pain-scale`
- `bin/test-engine-coverage --check-baseline flacc-paediatric-pain-scale`
- `bin/test-blank-assessment flacc-paediatric-pain-scale`
- `bin/test-engine-sql-values flacc-paediatric-pain-scale`
