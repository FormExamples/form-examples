# Modified Early Obstetric Warning Score (MEOWS) — Agent Instructions

Single-page clinical assessment form `modified-early-obstetric-warning-score`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `modified_early_obstetric_warning_score`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/modified-early-obstetric-warning-score/`

## Verification

- `bin/test-form modified-early-obstetric-warning-score`
- `bin/test-personas modified-early-obstetric-warning-score`
- `bin/test-engine-parity modified-early-obstetric-warning-score`
- `bin/test-engine-coverage --check-baseline modified-early-obstetric-warning-score`
- `bin/test-blank-assessment modified-early-obstetric-warning-score`
- `bin/test-engine-sql-values modified-early-obstetric-warning-score`
