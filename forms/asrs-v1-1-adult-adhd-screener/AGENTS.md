# WHO Adult ADHD Self-Report Scale (ASRS v1.1) — Agent Instructions

Single-page clinical assessment form `asrs-v1-1-adult-adhd-screener`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `asrs_v1_1_adult_adhd_screener`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/asrs-v1-1-adult-adhd-screener/`

## Verification

- `bin/test-form asrs-v1-1-adult-adhd-screener`
- `bin/test-personas asrs-v1-1-adult-adhd-screener`
- `bin/test-engine-parity asrs-v1-1-adult-adhd-screener`
- `bin/test-engine-coverage --check-baseline asrs-v1-1-adult-adhd-screener`
- `bin/test-blank-assessment asrs-v1-1-adult-adhd-screener`
- `bin/test-engine-sql-values asrs-v1-1-adult-adhd-screener`
