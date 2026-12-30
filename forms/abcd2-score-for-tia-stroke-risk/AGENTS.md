# ABCD2 Score for TIA Stroke Risk — Agent Instructions

Single-page clinical assessment form `abcd2-score-for-tia-stroke-risk`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `abcd2_score_for_tia_stroke_risk`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/abcd2-score-for-tia-stroke-risk/`

## Verification

- `bin/test-form abcd2-score-for-tia-stroke-risk`
- `bin/test-personas abcd2-score-for-tia-stroke-risk`
- `bin/test-engine-parity abcd2-score-for-tia-stroke-risk`
- `bin/test-engine-coverage --check-baseline abcd2-score-for-tia-stroke-risk`
- `bin/test-blank-assessment abcd2-score-for-tia-stroke-risk`
- `bin/test-engine-sql-values abcd2-score-for-tia-stroke-risk`
