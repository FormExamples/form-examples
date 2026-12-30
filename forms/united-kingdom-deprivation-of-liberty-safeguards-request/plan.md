# Plan — UK Deprivation of Liberty Safeguards (DoLS Form 1) Request

Implementation plan for `united-kingdom-deprivation-of-liberty-safeguards-request`.

1. Author domain specification (`spec/index.md`) and clinical references (`doc/`).
2. Author PostgreSQL 19 schema migrations (`sql/`) and regenerate derived XML, FHIR R5, Protobuf, and OpenAPI 3.1 artefacts.
3. Implement the deterministic scoring engine and single-page wizard + clinician dashboard in both HTML and SvelteKit.
4. Implement the Rust Axum + `axa` + `sqlx` JSON API crate with soft delete, RFC 7396 PATCH merge, and integration tests.
5. Verify personas, engine parity, >=99% line coverage, blank-assessment safety, and SQL conformance.
