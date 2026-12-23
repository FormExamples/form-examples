# QRISK3 Cardiovascular Disease Risk Score — plan

Implementation roadmap. See [`spec/index.md`](./spec/index.md) for the contract.

## Status

All four layers built as of 2026-07-02: foundation docs (`index.md`,
`spec/index.md`, `AGENTS.md`, `plan.md`, `tasks.md`); SQL migrations in `sql/`
plus the generated representations (XML, FHIR R5, protobuf, OpenAPI, Axum
setup script); both consolidated front-ends (`front-end-with-html` and
`front-end-with-svelte`); and the `back-end-with-axum` Rust JSON API.
`CHANGELOG.md` and `examples/` are in place.

## Roadmap

1. **Foundation docs** — index, spec, agent instructions. ✅
2. **SQL migrations** — single assessment table in `sql/`: context and
   identification fields, the QRISK3 model inputs, eligibility flags, timestamps;
   UUIDv4 PK. Source of truth.
3. **Generated representations** — run the XML, FHIR R5, protobuf, OpenAPI, and
   Axum setup generators.
4. **Engine** — eligibility, completeness, and flags, with Vitest tests. The QRISK3
   percentage is not calculated: that waits for a licence decision.
5. **Front-ends** — consolidated `front-end-with-html` (Lily wizard + dashboard)
   and `front-end-with-svelte` (Lily; RESTful `/<plural>/` list + `/<plural>/[id]`
   form).
6. **Back-end** — `back-end-with-axum` Rust axum + axa JSON API, relational
   per-table schema.
7. **Verify** — `bin/test-form qrisk3-cardiovascular-disease-risk-score`, Lily
   drift checks, spec / changelog drift checks.

## Design notes

- QRISK3 is licensed software. The form holds no coefficients and no substitute
  formula; it records the inputs and points to <https://qrisk.org>.
- The erectile-dysfunction input applies only to men.
- Townsend deprivation is optional.
- Eligibility guards (established CVD, familial hypercholesterolaemia, age outside
  25–84) drive the "not eligible" flag.
- The wizard remains one continuous single-page wizard (8 steps).
