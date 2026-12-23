---
name: obstetrics-assessment-maintainer-skill
description: "Implementation workflow for maintaining and extending the Obstetrics Assessment form (forms/obstetrics-assessment/) — editing its spec, schema, or engine, regenerating derived artefacts, and running its verify gates. Use when implementing a change to this form's spec, SQL schema, front-end, back-end, or personas. For the repo-wide workflow, use form-examples-maintainer-skill instead."
---

# Obstetrics Assessment — Maintainer Skill

Implementation-facing companion to `obstetrics-assessment-skill` (this form's end-user concepts skill) and to `form-examples-maintainer-skill` (the repo-wide maintainer skill — read that one first for the golden rule, generators, and the full verify-gate catalogue). This skill is the one-form-scoped map.

## Directory layout

`forms/obstetrics-assessment/` contains:

| Subdirectory | Role |
| --- | --- |
| `sql` | source of truth |
| `xml` | generated |
| `fhir` | generated |
| `protobuf` | generated |
| `openapi` | generated |
| `front-end-with-html` | HTML + Lily (wizard + dashboard) |
| `front-end-with-svelte` | SvelteKit (wizard + dashboard) |
| `back-end-with-axum` | Rust + Axum JSON API |

Generated artefacts (`xml`, `fhir`, `protobuf`, `openapi`, the Axum setup script, `CHANGELOG.md`, `examples/assessment.json`) are never hand-edited — regenerate them instead; see the tool catalogue in [`/AGENTS.md`](../../../../AGENTS.md).

## Scoring system

- **Instrument**: this form's own list of antenatal risk factors, informed by NICE NG201 (*Antenatal care*), NG133, NG3 and CG192. NICE publishes no low, moderate or high antenatal score; the levels and the `NG201-` rule IDs are the form's own
- **Range**: Low Risk / Moderate Risk / High Risk
- **Categories**:
  - Low Risk: midwifery-led care
  - Moderate Risk: obstetric input at key milestones
  - High Risk: consultant-led / multidisciplinary care
- **Engine files**: `types.ts`, `antenatal-grader.ts`, `rules.ts`, `flagged-issues.ts`, `utils.ts`
- **Test file**: `antenatal-grader.test.ts`

## Verify

```sh
bin/test-form obstetrics-assessment
bin/test-sql-apply obstetrics-assessment
bin/test-personas obstetrics-assessment
bin/test-e2e --html obstetrics-assessment
```

## See also

- [`../../AGENTS.md`](../../AGENTS.md) — this form's agent instructions.
- [`../../spec/index.md`](../../spec/index.md) — living domain spec.
- [`../../tasks.md`](../../tasks.md) — task tracking.
- [`../../../../AGENTS.md`](../../../../AGENTS.md) — repo-wide tool catalogue and verify gates.
