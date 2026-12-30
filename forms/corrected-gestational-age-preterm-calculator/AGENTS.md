# Preterm Infant Corrected Gestational Age Calculator — Agent Instructions

Single-page clinical assessment form `corrected-gestational-age-preterm-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `corrected_gestational_age_preterm_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/corrected-gestational-age-preterm-calculator/`

## Verification

- `bin/test-form corrected-gestational-age-preterm-calculator`
- `bin/test-personas corrected-gestational-age-preterm-calculator`
- `bin/test-engine-parity corrected-gestational-age-preterm-calculator`
- `bin/test-engine-coverage --check-baseline corrected-gestational-age-preterm-calculator`
- `bin/test-blank-assessment corrected-gestational-age-preterm-calculator`
- `bin/test-engine-sql-values corrected-gestational-age-preterm-calculator`
