# Systematic Coronary Risk Evaluation 2 Diabetes: Back-end with Rust Axum (JSON API)

Server-side Rust JSON API for the Systematic Coronary Risk Evaluation 2 Diabetes form. Pure back-end: no HTML
rendering, no Tera templates, no HTMX, no Alpine.js, no CSS, no Lily
Design System.

The HTTP contract is one REST resource per table in [`../sql/`](../sql/), under
`/api/systematic-coronary-risk-evaluation-2-diabetes/`. The crate serves its OpenAPI document at
`/api/systematic-coronary-risk-evaluation-2-diabetes/openapi.yaml`
([`../openapi/combined/openapi.yaml`](../openapi/combined/openapi.yaml)).

See [AGENTS.md](AGENTS.md) for the project layout, [spec/index.md](spec/index.md)
for the JSON API contract, and the parent
[AGENTS/back-end-with-axum.md](../../../AGENTS/back-end-with-axum.md) for
the canonical back-end stack and conventions.
