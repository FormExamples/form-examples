# United Kingdom NHS England Medical Exemption Certificate: Back-end with Rust Axum (JSON API)

Server-side Rust JSON API for the United Kingdom NHS England Medical Exemption Certificate form. Pure back-end: no HTML
rendering, no Tera templates, no HTMX, no Alpine.js, no CSS, no Lily
Design System.

The HTTP contract is one REST resource per table in [`../sql/`](../sql/), under
`/api/united-kingdom-nhs-england-medical-exemption-certificate/`. The crate serves its OpenAPI document at
`/api/united-kingdom-nhs-england-medical-exemption-certificate/openapi.yaml`
([`../openapi/combined/openapi.yaml`](../openapi/combined/openapi.yaml)).

See [AGENTS.md](AGENTS.md) for the project layout, [spec/index.md](spec/index.md)
for the JSON API contract, and the parent
[AGENTS/back-end-with-axum.md](../../../AGENTS/back-end-with-axum.md) for
the canonical back-end stack and conventions.
