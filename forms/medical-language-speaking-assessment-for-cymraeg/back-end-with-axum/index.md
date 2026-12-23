# Medical Language Speaking Assessment For Cymraeg: Back-end with Rust Axum (JSON API)

Server-side Rust JSON API for the Medical Language Speaking Assessment For Cymraeg form. Pure back-end: no HTML
rendering, no Tera templates, no HTMX, no Alpine.js, no CSS, no Lily
Design System.

The HTTP contract is one REST resource per table in [`../sql/`](../sql/), under
`/api/medical-language-speaking-assessment-for-cymraeg/`. The crate serves its OpenAPI document at
`/api/medical-language-speaking-assessment-for-cymraeg/openapi.yaml`
([`../openapi/combined/openapi.yaml`](../openapi/combined/openapi.yaml)).

See [AGENTS.md](AGENTS.md) for the project layout, [spec/index.md](spec/index.md)
for the JSON API contract, and the parent
[AGENTS/back-end-with-axum.md](../../../AGENTS/back-end-with-axum.md) for
the canonical back-end stack and conventions.
