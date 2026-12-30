# CKD-MBD Calcium-Phosphate Product (Ca × PO₄) Calculator — Agent Instructions

Single-page clinical assessment form `calcium-phosphate-product-and-ckd-mbd-calculator`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `calcium_phosphate_product_and_ckd_mbd_calculator`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/calcium-phosphate-product-and-ckd-mbd-calculator/`

## Verification

- `bin/test-form calcium-phosphate-product-and-ckd-mbd-calculator`
- `bin/test-personas calcium-phosphate-product-and-ckd-mbd-calculator`
- `bin/test-engine-parity calcium-phosphate-product-and-ckd-mbd-calculator`
- `bin/test-engine-coverage --check-baseline calcium-phosphate-product-and-ckd-mbd-calculator`
- `bin/test-blank-assessment calcium-phosphate-product-and-ckd-mbd-calculator`
- `bin/test-engine-sql-values calcium-phosphate-product-and-ckd-mbd-calculator`
