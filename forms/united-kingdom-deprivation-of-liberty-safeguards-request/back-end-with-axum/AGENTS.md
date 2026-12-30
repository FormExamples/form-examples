# UK Deprivation of Liberty Safeguards (DoLS Form 1) Request — Back-end with Rust Axum (JSON API)

Pure JSON API back-end for the UK Deprivation of Liberty Safeguards (DoLS Form 1) Request form, built with axum, axa, sqlx,
and PostgreSQL. **No HTML rendering, no Tera templates, no HTMX, no
Alpine.js, no CSS, no Lily Design System.**

@../../../AGENTS/back-end-with-axum.md

## Layout

- This directory is the crate: `src/united_kingdom_deprivation_of_liberty_safeguards_request/` holds `app.rs`
  (wiring and route registration), `controllers/`, `models/`, `support/`, and
  `bin/main.rs`; alongside `migrations/` (plain SQL) and `tests/`. Settings come
  from the environment.
- **Relational per-table schema** mirroring [`../sql/`](../sql/): one sqlx
  model and one RESTful scaffold controller per SQL table — patients,
  clinicians, the form's own tables, and (where the form is scored) the
  grade / grade_rule / grade_flag tables. There is no single JSONB blob table.

## JSON API

A RESTful JSON resource is served per domain table under `/api/united-kingdom-deprivation-of-liberty-safeguards-request/…`, each
supporting list (`GET`), create (`POST`), and `GET` / `PUT` / `PATCH` /
`DELETE` by id. All bodies are `application/json` with camelCase keys via
`serde(rename_all = "camelCase")`. Prometheus metrics are exposed at
`/metrics`. The registered domain controllers are:

  - `clinician`
  - `openapi`
  - `patient`
  - `uk_dols_request`
  - `uk_dols_request_grade`
  - `uk_dols_request_grade_flag`
  - `uk_dols_request_grade_rule`

## Engine

None. The front ends grade the form (`../front-end-with-html/js/`,
`../front-end-with-svelte/src/lib/`); this crate stores and serves the result.

## Verify

```sh
cargo check --all-targets && cargo test
```
