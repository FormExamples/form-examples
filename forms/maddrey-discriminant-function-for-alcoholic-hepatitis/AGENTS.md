# Maddrey's Discriminant Function for Alcoholic Hepatitis — Agent Instructions

Single-page clinical assessment form `maddrey-discriminant-function-for-alcoholic-hepatitis`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `maddrey_discriminant_function_for_alcoholic_hepatitis`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/maddrey-discriminant-function-for-alcoholic-hepatitis/`

## Verification

- `bin/test-form maddrey-discriminant-function-for-alcoholic-hepatitis`
- `bin/test-personas maddrey-discriminant-function-for-alcoholic-hepatitis`
- `bin/test-engine-parity maddrey-discriminant-function-for-alcoholic-hepatitis`
- `bin/test-engine-coverage --check-baseline maddrey-discriminant-function-for-alcoholic-hepatitis`
- `bin/test-blank-assessment maddrey-discriminant-function-for-alcoholic-hepatitis`
- `bin/test-engine-sql-values maddrey-discriminant-function-for-alcoholic-hepatitis`
