# Alvarado Score for Acute Appendicitis (MANTRELS) — Agent Instructions

Single-page clinical assessment form `alvarado-score-for-appendicitis`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `alvarado_score_for_appendicitis`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/alvarado-score-for-appendicitis/`

## Verification

- `bin/test-form alvarado-score-for-appendicitis`
- `bin/test-personas alvarado-score-for-appendicitis`
- `bin/test-engine-parity alvarado-score-for-appendicitis`
- `bin/test-engine-coverage --check-baseline alvarado-score-for-appendicitis`
- `bin/test-blank-assessment alvarado-score-for-appendicitis`
- `bin/test-engine-sql-values alvarado-score-for-appendicitis`
