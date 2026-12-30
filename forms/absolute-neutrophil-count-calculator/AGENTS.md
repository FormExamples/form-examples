# Absolute Neutrophil Count (ANC) & Neutropenic Sepsis Calculator — Agent Instructions

Single-page clinical assessment form `absolute-neutrophil-count-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `absolute_neutrophil_count_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/absolute-neutrophil-count-calculator/`

## Verification

- `bin/test-form absolute-neutrophil-count-calculator`
- `bin/test-personas absolute-neutrophil-count-calculator`
- `bin/test-engine-parity absolute-neutrophil-count-calculator`
- `bin/test-engine-coverage --check-baseline absolute-neutrophil-count-calculator`
- `bin/test-blank-assessment absolute-neutrophil-count-calculator`
- `bin/test-engine-sql-values absolute-neutrophil-count-calculator`
