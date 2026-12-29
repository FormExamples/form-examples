# Cervical Screening record — tasks

Task tracking. See [`plan.md`](./plan.md) for the roadmap.

## Done

- [x] Withhold recall on incomplete, symptomatic or conflicting records.
  Keep conflicting cytology editable and check programme recall history.

- [x] Author `index.md` (title, scope, data captured & result-classification
      model, assessment steps, conventions, compliance, references).
- [x] Author `spec/index.md` (data model, result/outcome algorithm, flagged
      issues, I/O shapes, acceptance criteria).
- [x] Author `AGENTS.md` (directory map, classification engine shape and files,
      result classes and management outcomes, conventions, compliance).
- [x] Author `plan.md` and `tasks.md`.
- [x] SQL migrations in `sql/` (screening table, UUIDv4 PK, timestamps).
- [x] Generated XML, FHIR R5, protobuf, OpenAPI, Axum setup.
- [x] Classification engine (`types.ts`, `utils.ts`, `screening-rules.ts`,
      `screening-grader.ts`, `flagged-issues.ts`) + Vitest tests.
- [x] `front-end-with-html` (Lily wizard + dashboard).
- [x] `front-end-with-svelte` (Lily wizard + dashboard).
- [x] `back-end-with-axum` (Rust axum + axa JSON API).
- [x] Lily HTML / Svelte drift checks pass.
- [x] Scaffolded `CHANGELOG.md` and `examples/`.

## To do

- [ ] `bin/test-form cervical-screening` passes.
