# Cervical Screening record — plan

Implementation roadmap. See [`spec/index.md`](./spec/index.md) for the contract.

## Status

All four layers are built (2026-07-02): foundation docs (`index.md`,
`spec/index.md`, `AGENTS.md`, `plan.md`, `tasks.md`); SQL migrations plus
generated representations (XML, FHIR R5, protobuf, OpenAPI, Axum setup);
both consolidated front-ends (`front-end-with-html` and
`front-end-with-svelte`, Lily-clean); and the `back-end-with-axum` Rust
JSON-API crate. `CHANGELOG.md` and `examples/` are in place.

## Roadmap

1. **Foundation docs** — index, spec, agent instructions. ✅
2. **SQL migrations** — single screening table in `sql/`: encounter context,
   identification, eligibility, consent, symptoms, sample adequacy, hrHPV result,
   reflex cytology, timestamps; UUIDv4 PK. Source of truth.
3. **Generated representations** — run the XML, FHIR R5, protobuf, OpenAPI, and
   Axum setup generators.
4. **Classification engine** — `types.ts`, `utils.ts`, `screening-rules.ts`,
   `screening-grader.ts`, `flagged-issues.ts` with Vitest tests covering every
   result class, management action, the eligibility and adequacy gates, and each
   reflex-cytology branch.
5. **Front-ends** — consolidated `front-end-with-html` (Lily wizard + dashboard)
   and `front-end-with-svelte` (Lily; RESTful `/<plural>/` list + `/<plural>/[id]`
   form).
6. **Back-end** — `back-end-with-axum` Rust axum + axa JSON API, relational
   per-table schema.
7. **Verify** — `bin/test-form cervical-screening`, Lily drift checks, spec /
   changelog drift checks.

## Design notes

- Documentation + result-classification form: the engine emits a
  `resultClass` + `managementAction` pair, not a numeric score. Do not build an
  additive scorer.
- The pathway is **HPV primary**: reflex cytology is meaningful only when the
  hrHPV result is positive. Keep a saved cytology grade editable if the
  primary result changes so the user can resolve conflicts.
- Review conflicts before applying eligibility (age 25–64, not ceased) → sample adequacy →
  hrHPV → reflex cytology. An earlier gate short-circuits the later branches.
- Symptoms are handled orthogonally: a symptomatic patient is flagged for the
  separate NG12 symptomatic pathway regardless of the screen result; the screen
  is not a substitute for symptomatic assessment.
- Use the programme record for the recall interval. Require consent, an
  adequate sample, known eligibility and absence of symptoms for recall.
