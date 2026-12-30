# HEART Score for Major Cardiac Events — Agent Instructions

Single-page clinical assessment form `heart-score-for-major-cardiac-events`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `heart_score_for_major_cardiac_events`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/heart-score-for-major-cardiac-events/`

## Verification

- `bin/test-form heart-score-for-major-cardiac-events`
- `bin/test-personas heart-score-for-major-cardiac-events`
- `bin/test-engine-parity heart-score-for-major-cardiac-events`
- `bin/test-engine-coverage --check-baseline heart-score-for-major-cardiac-events`
- `bin/test-blank-assessment heart-score-for-major-cardiac-events`
- `bin/test-engine-sql-values heart-score-for-major-cardiac-events`
