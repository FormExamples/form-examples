# Diabetes Eye Screening record — tasks

Task tracking. See [`plan.md`](./plan.md) for the roadmap.

## Done

- [x] Author `index.md` (title, scope, data captured & classification model,
      assessment steps, conventions, compliance, references).
- [x] Author `spec/index.md` (data model per eye, grading / outcome algorithm,
      flagged issues, I/O shapes, acceptance criteria).
- [x] Author `AGENTS.md` (directory map, grading engine shape and files,
      conventions, compliance).
- [x] Author `plan.md` and `tasks.md`.
- [x] SQL migrations in `sql/` (screening table, right/left eye grading blocks,
      UUIDv4 PK, timestamps).
- [x] Generated XML, FHIR R5, protobuf, OpenAPI, Axum setup.
- [x] Grading engine (`types.ts`, `utils.ts`, `diabetes-eye-rules.ts`, `diabetes-eye-grader.ts`,
      `flagged-issues.ts`) + Vitest tests.
- [x] `front-end-with-html` (Lily wizard + dashboard).
- [x] `front-end-with-svelte` (Lily wizard + dashboard).
- [x] `back-end-with-axum` (Rust axum + axa JSON API).
- [x] Lily HTML / Svelte drift checks pass.
- [x] Scaffolded `CHANGELOG.md` and `examples/`.
- [x] Verify all six R, M and U omissions, known referrals and PDF marker labels.
- [x] Run structural checks with `TEST_FORM_SKIP_CARGO=1 bin/test-form diabetes-eye-screening`.

## To do

- [ ] Verify the Rust tests against PostgreSQL.
