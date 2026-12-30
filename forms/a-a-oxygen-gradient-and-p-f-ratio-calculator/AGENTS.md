# A-a Oxygen Gradient & PaO₂/FiO₂ (P/F) Ratio Calculator — Agent Instructions

Single-page clinical assessment form `a-a-oxygen-gradient-and-p-f-ratio-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `a_a_oxygen_gradient_and_p_f_ratio_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/a-a-oxygen-gradient-and-p-f-ratio-calculator/`

## Verification

- `bin/test-form a-a-oxygen-gradient-and-p-f-ratio-calculator`
- `bin/test-personas a-a-oxygen-gradient-and-p-f-ratio-calculator`
- `bin/test-engine-parity a-a-oxygen-gradient-and-p-f-ratio-calculator`
- `bin/test-engine-coverage --check-baseline a-a-oxygen-gradient-and-p-f-ratio-calculator`
- `bin/test-blank-assessment a-a-oxygen-gradient-and-p-f-ratio-calculator`
- `bin/test-engine-sql-values a-a-oxygen-gradient-and-p-f-ratio-calculator`
