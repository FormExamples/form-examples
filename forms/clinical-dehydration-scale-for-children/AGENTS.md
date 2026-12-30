# Clinical Dehydration Scale (CDS) for Children — Agent Instructions

Single-page clinical assessment form `clinical-dehydration-scale-for-children`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `clinical_dehydration_scale_for_children`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/clinical-dehydration-scale-for-children/`

## Verification

- `bin/test-form clinical-dehydration-scale-for-children`
- `bin/test-personas clinical-dehydration-scale-for-children`
- `bin/test-engine-parity clinical-dehydration-scale-for-children`
- `bin/test-engine-coverage --check-baseline clinical-dehydration-scale-for-children`
- `bin/test-blank-assessment clinical-dehydration-scale-for-children`
- `bin/test-engine-sql-values clinical-dehydration-scale-for-children`
