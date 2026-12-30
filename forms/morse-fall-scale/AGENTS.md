# Morse Fall Scale (Inpatient Fall Risk) — Agent Instructions

Single-page clinical assessment form `morse-fall-scale`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `morse_fall_scale`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/morse-fall-scale/`

## Verification

- `bin/test-form morse-fall-scale`
- `bin/test-personas morse-fall-scale`
- `bin/test-engine-parity morse-fall-scale`
- `bin/test-engine-coverage --check-baseline morse-fall-scale`
- `bin/test-blank-assessment morse-fall-scale`
- `bin/test-engine-sql-values morse-fall-scale`
