# Simplified PESI (sPESI) Score for Pulmonary Embolism — Agent Instructions

Single-page clinical assessment form `simplified-pesi-score-for-pulmonary-embolism`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `simplified_pesi_score_for_pulmonary_embolism`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/simplified-pesi-score-for-pulmonary-embolism/`

## Verification

- `bin/test-form simplified-pesi-score-for-pulmonary-embolism`
- `bin/test-personas simplified-pesi-score-for-pulmonary-embolism`
- `bin/test-engine-parity simplified-pesi-score-for-pulmonary-embolism`
- `bin/test-engine-coverage --check-baseline simplified-pesi-score-for-pulmonary-embolism`
- `bin/test-blank-assessment simplified-pesi-score-for-pulmonary-embolism`
- `bin/test-engine-sql-values simplified-pesi-score-for-pulmonary-embolism`
