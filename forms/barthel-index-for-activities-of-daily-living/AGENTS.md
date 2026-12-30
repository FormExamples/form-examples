# Barthel Index for Activities of Daily Living — Agent Instructions

Single-page clinical assessment form `barthel-index-for-activities-of-daily-living`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `barthel_index_for_activities_of_daily_living`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/barthel-index-for-activities-of-daily-living/`

## Verification

- `bin/test-form barthel-index-for-activities-of-daily-living`
- `bin/test-personas barthel-index-for-activities-of-daily-living`
- `bin/test-engine-parity barthel-index-for-activities-of-daily-living`
- `bin/test-engine-coverage --check-baseline barthel-index-for-activities-of-daily-living`
- `bin/test-blank-assessment barthel-index-for-activities-of-daily-living`
- `bin/test-engine-sql-values barthel-index-for-activities-of-daily-living`
