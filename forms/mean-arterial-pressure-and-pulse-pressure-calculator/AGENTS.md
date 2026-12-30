# Mean Arterial Pressure (MAP), Pulse Pressure & Shock Index Calculator — Agent Instructions

Single-page clinical assessment form `mean-arterial-pressure-and-pulse-pressure-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `mean_arterial_pressure_and_pulse_pressure_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/mean-arterial-pressure-and-pulse-pressure-calculator/`

## Verification

- `bin/test-form mean-arterial-pressure-and-pulse-pressure-calculator`
- `bin/test-personas mean-arterial-pressure-and-pulse-pressure-calculator`
- `bin/test-engine-parity mean-arterial-pressure-and-pulse-pressure-calculator`
- `bin/test-engine-coverage --check-baseline mean-arterial-pressure-and-pulse-pressure-calculator`
- `bin/test-blank-assessment mean-arterial-pressure-and-pulse-pressure-calculator`
- `bin/test-engine-sql-values mean-arterial-pressure-and-pulse-pressure-calculator`
