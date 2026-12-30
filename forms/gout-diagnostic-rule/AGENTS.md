# Acute Gout Clinical Diagnostic Rule (Janssens) — Agent Instructions

Single-page clinical assessment form `gout-diagnostic-rule`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `gout_diagnostic_rule`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/gout-diagnostic-rule/`

## Verification

- `bin/test-form gout-diagnostic-rule`
- `bin/test-personas gout-diagnostic-rule`
- `bin/test-engine-parity gout-diagnostic-rule`
- `bin/test-engine-coverage --check-baseline gout-diagnostic-rule`
- `bin/test-blank-assessment gout-diagnostic-rule`
- `bin/test-engine-sql-values gout-diagnostic-rule`
