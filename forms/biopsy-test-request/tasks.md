# Biopsy Test Request — tasks

## Schema (source of truth)

- [x] `00_create_extensions.sql`, `01_create_function_set_updated_at.sql`
- [x] `02_create_table_patient.sql`, `03_create_table_clinician.sql`
- [x] `04_create_table_biopsy_test_request.sql`
- [x] `05_…_grade.sql`, `06_…_grade_rule.sql`, `07_…_grade_flag.sql`

## Generated representations

- [x] XML + DTD (`xml/`)
- [x] FHIR R5 JSON (`fhir/r5/`)
- [x] Protocol Buffers (`protobuf/`)
- [x] OpenAPI 3.1 (`openapi/`)
- [x] Axum setup script (`back-end-with-axum-setup`)
- [x] `schema.sql`, `examples/`, `spec.md`, `CHANGELOG.md`

## Documentation

- [x] `index.md`, `AGENTS.md`, `plan.md`, `tasks.md`
- [x] Subdirectory AI doc files + README symlinks
- [x] `doc/` clinical reference notes

## Front-ends

- [x] `front-end-with-html`
- [x] `front-end-with-svelte`
- [x] Enforce required booking answers in both engines. Check individual
  omissions, optional measurements, raised risk and emergency triage.

## Back-end

- [x] `back-end-with-axum` Rust JSON API crate
- [ ] `cargo test` green (requires local Postgres)
