# Plan — US FMLA Medical Certification — Family Member (Form WH-380-F)

Implementation plan for `united-states-fmla-family-care-certification-wh-380-f`.

1. Author domain specification (`spec/index.md`) and clinical references (`doc/`).
2. Author PostgreSQL 19 schema migrations (`sql/`) and regenerate derived XML, FHIR R5, Protobuf, and OpenAPI 3.1 artefacts.
3. Implement the deterministic scoring engine and single-page wizard + clinician dashboard in both HTML and SvelteKit.
4. Implement the Rust Axum + `axa` + `sqlx` JSON API crate with soft delete, RFC 7396 PATCH merge, and integration tests.
5. Verify personas, engine parity, >=99% line coverage, blank-assessment safety, and SQL conformance.
