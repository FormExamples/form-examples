# Hypertension Annual Review — tasks

Task tracking. See [`plan.md`](./plan.md) for the roadmap.

## Done

- [x] Test alternative reading pairs, isolated raised values and the source of severe readings on both stacks.

- [x] Author `index.md` (title, scope, sections captured, control-classification
      & completeness model, assessment steps, conventions, compliance,
      references).
- [x] Author `spec/index.md` (data model, control/completeness algorithm, flagged
      issues, I/O shapes, acceptance criteria).
- [x] Author `AGENTS.md` (directory map, classification engine shape and files,
      conventions, compliance).
- [x] Author `plan.md` and `tasks.md`.
- [x] SQL migrations in `sql/` (review table, UUIDv4 PK, timestamps).
- [x] Generated XML, FHIR R5, protobuf, OpenAPI, Axum setup.
- [x] Classification engine (`types.ts`, `utils.ts`, `review-rules.ts`,
      `review-grader.ts`, `flagged-issues.ts`) + Vitest tests.
- [x] `front-end-with-html` (Lily wizard + dashboard).
- [x] `front-end-with-svelte` (Lily wizard + dashboard).
- [x] `back-end-with-axum` (Rust axum + axa JSON API).
- [x] Lily HTML / Svelte drift checks pass.
- [x] Scaffolded `CHANGELOG.md` and `examples/`.

## To do

- [ ] `bin/test-form hypertension-review` passes.
