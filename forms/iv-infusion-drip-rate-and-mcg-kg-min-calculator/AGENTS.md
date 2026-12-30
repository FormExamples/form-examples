# IV Infusion Pump Rate (mL/hr) & mcg/kg/min Calculator — Agent Instructions

Single-page clinical assessment form `iv-infusion-drip-rate-and-mcg-kg-min-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `iv_infusion_drip_rate_and_mcg_kg_min_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/iv-infusion-drip-rate-and-mcg-kg-min-calculator/`

## Verification

- `bin/test-form iv-infusion-drip-rate-and-mcg-kg-min-calculator`
- `bin/test-personas iv-infusion-drip-rate-and-mcg-kg-min-calculator`
- `bin/test-engine-parity iv-infusion-drip-rate-and-mcg-kg-min-calculator`
- `bin/test-engine-coverage --check-baseline iv-infusion-drip-rate-and-mcg-kg-min-calculator`
- `bin/test-blank-assessment iv-infusion-drip-rate-and-mcg-kg-min-calculator`
- `bin/test-engine-sql-values iv-infusion-drip-rate-and-mcg-kg-min-calculator`
