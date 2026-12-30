# UK DVLA DIAB1 Form — Diabetes Medical Fitness to Drive — Back-end with Rust Axum (JSON API)

Pure JSON API back-end for the UK DVLA DIAB1 Form — Diabetes Medical Fitness to Drive form, built with axum, axa, sqlx,
and PostgreSQL. **No HTML rendering, no Tera templates, no HTMX, no
Alpine.js, no CSS, no Lily Design System.**

@../../../AGENTS/back-end-with-axum.md

## Layout

- This directory is the crate: `src/united_kingdom_driver_and_vehicle_licensing_agency_diab1_form/` holds `app.rs`
  (wiring and route registration), `controllers/`, `models/`, `support/`, and
  `bin/main.rs`; alongside `migrations/` (plain SQL) and `tests/`. Settings come
  from the environment.
- **Relational per-table schema** mirroring [`../sql/`](../sql/): one sqlx
  model and one RESTful scaffold controller per SQL table — patients,
  clinicians, the form's own tables, and (where the form is scored) the
  grade / grade_rule / grade_flag tables. There is no single JSONB blob table.

## JSON API

A RESTful JSON resource is served per domain table under `/api/united-kingdom-driver-and-vehicle-licensing-agency-diab1-form/…`, each
supporting list (`GET`), create (`POST`), and `GET` / `PUT` / `PATCH` /
`DELETE` by id. All bodies are `application/json` with camelCase keys via
`serde(rename_all = "camelCase")`. Prometheus metrics are exposed at
`/metrics`. The registered domain controllers are:

  - `clinician`
  - `openapi`
  - `patient`
  - `uk_dvla_diab1`
  - `uk_dvla_diab1_grade`
  - `uk_dvla_diab1_grade_flag`
  - `uk_dvla_diab1_grade_rule`

## Engine

None. The front ends grade the form (`../front-end-with-html/js/`,
`../front-end-with-svelte/src/lib/`); this crate stores and serves the result.

## Verify

```sh
cargo check --all-targets && cargo test
```
