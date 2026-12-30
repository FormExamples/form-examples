# Corrected Phenytoin Calculator (Winter-Tozer / Sheiner-Tozer) — Agent Instructions

Single-page clinical assessment form `corrected-phenytoin-winter-tozer-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `corrected_phenytoin_winter_tozer_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/corrected-phenytoin-winter-tozer-calculator/`

## Verification

- `bin/test-form corrected-phenytoin-winter-tozer-calculator`
- `bin/test-personas corrected-phenytoin-winter-tozer-calculator`
- `bin/test-engine-parity corrected-phenytoin-winter-tozer-calculator`
- `bin/test-engine-coverage --check-baseline corrected-phenytoin-winter-tozer-calculator`
- `bin/test-blank-assessment corrected-phenytoin-winter-tozer-calculator`
- `bin/test-engine-sql-values corrected-phenytoin-winter-tozer-calculator`
