# Bone Marrow Donation Assessment: Back-end with Rust Axum (JSON API)

Server-side Rust JSON API for the Bone Marrow Donation Assessment form. Pure back-end: no HTML
rendering, no Tera templates, no HTMX, no Alpine.js, no CSS, no Lily
Design System.

The HTTP contract is one REST resource per table in [`../sql/`](../sql/), under
`/api/bone-marrow-donation-assessment/`. The crate serves its OpenAPI document at
`/api/bone-marrow-donation-assessment/openapi.yaml`
([`../openapi/combined/openapi.yaml`](../openapi/combined/openapi.yaml)).

See [AGENTS.md](AGENTS.md) for the project layout, [spec/index.md](spec/index.md)
for the JSON API contract, and the parent
[AGENTS/back-end-with-axum.md](../../../AGENTS/back-end-with-axum.md) for
the canonical back-end stack and conventions.
