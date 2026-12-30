# STOP-BANG Sleep Apnoea Screening Questionnaire — Agent Instructions

Single-page clinical assessment form `stop-bang-sleep-apnoea-screening`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `stop_bang_sleep_apnoea_screening`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/stop-bang-sleep-apnoea-screening/`

## Verification

- `bin/test-form stop-bang-sleep-apnoea-screening`
- `bin/test-personas stop-bang-sleep-apnoea-screening`
- `bin/test-engine-parity stop-bang-sleep-apnoea-screening`
- `bin/test-engine-coverage --check-baseline stop-bang-sleep-apnoea-screening`
- `bin/test-blank-assessment stop-bang-sleep-apnoea-screening`
- `bin/test-engine-sql-values stop-bang-sleep-apnoea-screening`
