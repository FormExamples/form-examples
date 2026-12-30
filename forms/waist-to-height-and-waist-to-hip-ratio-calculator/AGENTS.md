# Waist-to-Height Ratio (NICE NG246) & Waist-to-Hip Ratio Calculator — Agent Instructions

Single-page clinical assessment form `waist-to-height-and-waist-to-hip-ratio-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `waist_to_height_and_waist_to_hip_ratio_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/waist-to-height-and-waist-to-hip-ratio-calculator/`

## Verification

- `bin/test-form waist-to-height-and-waist-to-hip-ratio-calculator`
- `bin/test-personas waist-to-height-and-waist-to-hip-ratio-calculator`
- `bin/test-engine-parity waist-to-height-and-waist-to-hip-ratio-calculator`
- `bin/test-engine-coverage --check-baseline waist-to-height-and-waist-to-hip-ratio-calculator`
- `bin/test-blank-assessment waist-to-height-and-waist-to-hip-ratio-calculator`
- `bin/test-engine-sql-values waist-to-height-and-waist-to-hip-ratio-calculator`
