# Corrected Sodium & Serum Osmolality Calculator — Agent Instructions

Single-page clinical assessment form `corrected-sodium-and-serum-osmolality-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `corrected_sodium_and_serum_osmolality_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/corrected-sodium-and-serum-osmolality-calculator/`

## Verification

- `bin/test-form corrected-sodium-and-serum-osmolality-calculator`
- `bin/test-personas corrected-sodium-and-serum-osmolality-calculator`
- `bin/test-engine-parity corrected-sodium-and-serum-osmolality-calculator`
- `bin/test-engine-coverage --check-baseline corrected-sodium-and-serum-osmolality-calculator`
- `bin/test-blank-assessment corrected-sodium-and-serum-osmolality-calculator`
- `bin/test-engine-sql-values corrected-sodium-and-serum-osmolality-calculator`
