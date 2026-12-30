# Modified Aldrete Post-Anaesthesia Recovery Score — Agent Instructions

Single-page clinical assessment form `modified-aldrete-recovery-score`.

## Source of truth

- Domain specification: [`spec/index.md`](spec/index.md)
- SQL migrations: [`sql/`](sql/) in schema `modified_aldrete_recovery_score`
- Scoring engines: `front-end-with-html/js/grader.js` and `front-end-with-svelte/src/lib/engine/grader.ts` (must agree on every persona and generated input)
- Back-end API: `back-end-with-axum/` served under `/api/modified-aldrete-recovery-score/`

## Verification

- `bin/test-form modified-aldrete-recovery-score`
- `bin/test-personas modified-aldrete-recovery-score`
- `bin/test-engine-parity modified-aldrete-recovery-score`
- `bin/test-engine-coverage --check-baseline modified-aldrete-recovery-score`
- `bin/test-blank-assessment modified-aldrete-recovery-score`
- `bin/test-engine-sql-values modified-aldrete-recovery-score`
