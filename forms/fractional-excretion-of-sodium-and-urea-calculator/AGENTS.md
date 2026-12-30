# Fractional Excretion of Sodium (FENa) & Urea (FEUrea) Calculator — Agent Instructions

Single-page clinical assessment form `fractional-excretion-of-sodium-and-urea-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `fractional_excretion_of_sodium_and_urea_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/fractional-excretion-of-sodium-and-urea-calculator/`

## Verification

- `bin/test-form fractional-excretion-of-sodium-and-urea-calculator`
- `bin/test-personas fractional-excretion-of-sodium-and-urea-calculator`
- `bin/test-engine-parity fractional-excretion-of-sodium-and-urea-calculator`
- `bin/test-engine-coverage --check-baseline fractional-excretion-of-sodium-and-urea-calculator`
- `bin/test-blank-assessment fractional-excretion-of-sodium-and-urea-calculator`
- `bin/test-engine-sql-values fractional-excretion-of-sodium-and-urea-calculator`
