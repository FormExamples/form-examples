# PHQ-9 Patient Health Questionnaire (Depression Severity) — Agent Instructions

Single-page clinical assessment form `phq-9-depression-scale`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `phq_9_depression_scale`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/phq-9-depression-scale/`

## Verification

- `bin/test-form phq-9-depression-scale`
- `bin/test-personas phq-9-depression-scale`
- `bin/test-engine-parity phq-9-depression-scale`
- `bin/test-engine-coverage --check-baseline phq-9-depression-scale`
- `bin/test-blank-assessment phq-9-depression-scale`
- `bin/test-engine-sql-values phq-9-depression-scale`
