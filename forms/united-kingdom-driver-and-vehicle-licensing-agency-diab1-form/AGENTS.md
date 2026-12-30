# UK DVLA DIAB1 Form — Diabetes Medical Fitness to Drive — Agent Instructions

Single-page clinical assessment form `united-kingdom-driver-and-vehicle-licensing-agency-diab1-form`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `united_kingdom_driver_and_vehicle_licensing_agency_diab1_form`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/united-kingdom-driver-and-vehicle-licensing-agency-diab1-form/`

## Verification

- `bin/test-form united-kingdom-driver-and-vehicle-licensing-agency-diab1-form`
- `bin/test-personas united-kingdom-driver-and-vehicle-licensing-agency-diab1-form`
- `bin/test-engine-parity united-kingdom-driver-and-vehicle-licensing-agency-diab1-form`
- `bin/test-engine-coverage --check-baseline united-kingdom-driver-and-vehicle-licensing-agency-diab1-form`
- `bin/test-blank-assessment united-kingdom-driver-and-vehicle-licensing-agency-diab1-form`
- `bin/test-engine-sql-values united-kingdom-driver-and-vehicle-licensing-agency-diab1-form`
