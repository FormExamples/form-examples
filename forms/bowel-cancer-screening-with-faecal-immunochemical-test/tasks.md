# Bowel Cancer Screening with Faecal Immunochemical Test (FIT) — tasks

Task tracking. See [`plan.md`](./plan.md) for the roadmap.

## Done

- [x] Author `index.md` (title, scope, data captured & result-classification
      model, assessment steps, conventions, compliance, references).
- [x] Author `spec/index.md` (data model, threshold/result algorithm, flagged
      issues, I/O shapes, acceptance criteria).
- [x] Author `AGENTS.md` (directory map, classification engine shape and files,
      conventions, compliance).
- [x] Author `plan.md` and `tasks.md`.
- [x] SQL migrations in `sql/` (assessment table, UUIDv4 PK, timestamps).
- [x] Generated XML, FHIR R5, protobuf, OpenAPI, Axum setup.
- [x] Classification engine (`types.ts`, `utils.ts`, `bowel-fit-rules.ts`,
      `bowel-fit-grader.ts`, `flagged-issues.ts`) + Vitest tests.
- [x] `front-end-with-html` (Lily wizard + dashboard).
- [x] `front-end-with-svelte` (Lily wizard + dashboard).
- [x] `back-end-with-axum` (Rust axum + axa JSON API).
- [x] Lily HTML / Svelte drift checks pass.
- [x] Scaffolded `CHANGELOG.md` and `examples/`.

- [x] Check missing kit details, haemoglobin and symptoms on both stacks and in reports.
- [x] Verify structure with `TEST_FORM_SKIP_CARGO=1 bin/test-form bowel-cancer-screening-with-faecal-immunochemical-test`.

## To do

- [ ] Run the Rust tests against PostgreSQL.
