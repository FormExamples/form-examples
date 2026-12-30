# LRINEC Score for Necrotizing Fasciitis — Agent Instructions

Single-page clinical assessment form `lrinec-score-for-necrotizing-fasciitis`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `lrinec_score_for_necrotizing_fasciitis`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/lrinec-score-for-necrotizing-fasciitis/`

## Verification

- `bin/test-form lrinec-score-for-necrotizing-fasciitis`
- `bin/test-personas lrinec-score-for-necrotizing-fasciitis`
- `bin/test-engine-parity lrinec-score-for-necrotizing-fasciitis`
- `bin/test-engine-coverage --check-baseline lrinec-score-for-necrotizing-fasciitis`
- `bin/test-blank-assessment lrinec-score-for-necrotizing-fasciitis`
- `bin/test-engine-sql-values lrinec-score-for-necrotizing-fasciitis`
