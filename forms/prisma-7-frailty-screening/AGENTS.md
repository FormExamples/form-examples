# PRISMA-7 Frailty Screening Tool — Agent Instructions

Single-page clinical assessment form `prisma-7-frailty-screening`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `prisma_7_frailty_screening`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/prisma-7-frailty-screening/`

## Verification

- `bin/test-form prisma-7-frailty-screening`
- `bin/test-personas prisma-7-frailty-screening`
- `bin/test-engine-parity prisma-7-frailty-screening`
- `bin/test-engine-coverage --check-baseline prisma-7-frailty-screening`
- `bin/test-blank-assessment prisma-7-frailty-screening`
- `bin/test-engine-sql-values prisma-7-frailty-screening`
