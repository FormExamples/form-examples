# Warfarin Time in Therapeutic Range (TTR %) & INR Safety Calculator — Agent Instructions

Single-page clinical assessment form `warfarin-time-in-therapeutic-range-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `warfarin_time_in_therapeutic_range_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/warfarin-time-in-therapeutic-range-calculator/`

## Verification

- `bin/test-form warfarin-time-in-therapeutic-range-calculator`
- `bin/test-personas warfarin-time-in-therapeutic-range-calculator`
- `bin/test-engine-parity warfarin-time-in-therapeutic-range-calculator`
- `bin/test-engine-coverage --check-baseline warfarin-time-in-therapeutic-range-calculator`
- `bin/test-blank-assessment warfarin-time-in-therapeutic-range-calculator`
- `bin/test-engine-sql-values warfarin-time-in-therapeutic-range-calculator`
