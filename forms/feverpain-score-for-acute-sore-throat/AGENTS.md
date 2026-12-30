# FeverPAIN Score for Acute Sore Throat — Agent Instructions

Single-page clinical assessment form `feverpain-score-for-acute-sore-throat`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `feverpain_score_for_acute_sore_throat`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/feverpain-score-for-acute-sore-throat/`

## Verification

- `bin/test-form feverpain-score-for-acute-sore-throat`
- `bin/test-personas feverpain-score-for-acute-sore-throat`
- `bin/test-engine-parity feverpain-score-for-acute-sore-throat`
- `bin/test-engine-coverage --check-baseline feverpain-score-for-acute-sore-throat`
- `bin/test-blank-assessment feverpain-score-for-acute-sore-throat`
- `bin/test-engine-sql-values feverpain-score-for-acute-sore-throat`
