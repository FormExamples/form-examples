# LDL Cholesterol Calculator (Friedewald & NIH Sampson 2020) — Agent Instructions

Single-page clinical assessment form `friedewald-and-sampson-ldl-cholesterol-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `friedewald_and_sampson_ldl_cholesterol_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/friedewald-and-sampson-ldl-cholesterol-calculator/`

## Verification

- `bin/test-form friedewald-and-sampson-ldl-cholesterol-calculator`
- `bin/test-personas friedewald-and-sampson-ldl-cholesterol-calculator`
- `bin/test-engine-parity friedewald-and-sampson-ldl-cholesterol-calculator`
- `bin/test-engine-coverage --check-baseline friedewald-and-sampson-ldl-cholesterol-calculator`
- `bin/test-blank-assessment friedewald-and-sampson-ldl-cholesterol-calculator`
- `bin/test-engine-sql-values friedewald-and-sampson-ldl-cholesterol-calculator`
