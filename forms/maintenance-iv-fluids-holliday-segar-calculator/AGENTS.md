# Maintenance IV Fluids Calculator (Holliday-Segar 4-2-1 Rule) — Agent Instructions

Single-page clinical assessment form `maintenance-iv-fluids-holliday-segar-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `maintenance_iv_fluids_holliday_segar_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/maintenance-iv-fluids-holliday-segar-calculator/`

## Verification

- `bin/test-form maintenance-iv-fluids-holliday-segar-calculator`
- `bin/test-personas maintenance-iv-fluids-holliday-segar-calculator`
- `bin/test-engine-parity maintenance-iv-fluids-holliday-segar-calculator`
- `bin/test-engine-coverage --check-baseline maintenance-iv-fluids-holliday-segar-calculator`
- `bin/test-blank-assessment maintenance-iv-fluids-holliday-segar-calculator`
- `bin/test-engine-sql-values maintenance-iv-fluids-holliday-segar-calculator`
