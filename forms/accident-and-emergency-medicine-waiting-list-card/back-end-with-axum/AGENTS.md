# Accident and Emergency Medicine Waiting List Card — Back-end with Rust Axum (JSON API)

Pure JSON API back-end for the Accident and Emergency Medicine Waiting List Card form, built with axum + axa + sqlx + PostgreSQL. **No HTML rendering, no Tera templates, no HTMX, no
Alpine.js, no CSS, no Lily Design System.**

@../../../AGENTS/back-end-with-axum.md

## Layout

- This directory is the Axum crate: `src/accident_and_emergency_medicine_waiting_list_card/` holds `app.rs`
  (route registration), `controllers/`, `models/`, `bin/main.rs`; alongside
  `migrations/` (plain SQL) and `tests/`. Settings come from the environment.
- **Relational per-table schema** mirroring [`../sql/`](../sql/): one sqlx
  model and one RESTful scaffold controller per SQL table — patients,
  clinicians, the form's own tables, and (where the form is scored) the
  grade / grade_rule / grade_flag tables. There is no single JSONB blob table.

**Table/database identifier note:** the full slug (`accident_and_emergency_medicine_waiting_list_card`) exceeds PostgreSQL's 63-byte `NAMEDATALEN` limit once combined with index/trigger suffixes (e.g. `trigger_..._appointment_updated_at`), so table names, the database name, and FK/column names use the shortened form `ae_medicine_waiting_list_card` instead. The crate name, the `src/` module directory, and every human-facing name keep the full specialty name — only the low-level SQL/Rust identifier layer is shortened.

## JSON API

A RESTful JSON resource is served per domain table under `/api/accident-and-emergency-medicine-waiting-list-card/…`, each
supporting list (`GET`), create (`POST`), and `GET` / `PUT` / `PATCH` /
`DELETE` by id. All bodies are `application/json` with camelCase keys via
`serde(rename_all = "camelCase")`. Prometheus metrics are exposed at
`/metrics`. The registered domain controllers are:

  - `ae_medicine_waiting_list_card`
  - `ae_medicine_waiting_list_card_appointment`
  - `ae_medicine_waiting_list_card_grade`
  - `ae_medicine_waiting_list_card_grade_flag`
  - `ae_medicine_waiting_list_card_grade_rule`
  - `patient`
  - `practitioner`

## Engine

None. The front ends grade the form (`../front-end-with-html/js/`,
`../front-end-with-svelte/src/lib/`); this crate stores and serves the result.

## Verify

```sh
cargo check --all-targets && cargo test
```
