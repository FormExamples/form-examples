# Plan — United States FMLA Medical Certification (Form WH-380-E)

Implementation plan for `united-states-fmla-medical-certification-wh-380-e`.

1. Author domain specification (`spec/index.md`) and clinical references (`doc/`).
2. Author PostgreSQL 19 schema migrations (`sql/`) and regenerate derived XML, FHIR R5, Protobuf, and OpenAPI 3.1 artefacts.
3. Implement the deterministic scoring engine and single-page wizard + clinician dashboard in both HTML and SvelteKit.
4. Implement the Rust Axum + `axa` + `sqlx` JSON API crate with soft delete, RFC 7396 PATCH merge, and integration tests.
5. Verify personas, engine parity, >=99% line coverage, blank-assessment safety, and SQL conformance.
