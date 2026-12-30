# Home Blood Pressure Monitoring (HBPM) Average Calculator (NICE NG136) — Agent Instructions

Single-page clinical assessment form `home-blood-pressure-monitoring-average-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `home_blood_pressure_monitoring_average_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/home-blood-pressure-monitoring-average-calculator/`

## Verification

- `bin/test-form home-blood-pressure-monitoring-average-calculator`
- `bin/test-personas home-blood-pressure-monitoring-average-calculator`
- `bin/test-engine-parity home-blood-pressure-monitoring-average-calculator`
- `bin/test-engine-coverage --check-baseline home-blood-pressure-monitoring-average-calculator`
- `bin/test-blank-assessment home-blood-pressure-monitoring-average-calculator`
- `bin/test-engine-sql-values home-blood-pressure-monitoring-average-calculator`
