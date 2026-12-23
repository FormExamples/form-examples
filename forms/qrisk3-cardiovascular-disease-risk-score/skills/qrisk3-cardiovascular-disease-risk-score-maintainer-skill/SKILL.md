---
name: qrisk3-cardiovascular-disease-risk-score-maintainer-skill
description: "Implementation workflow for maintaining and extending the QRISK3 Cardiovascular Disease Risk Score form (forms/qrisk3-cardiovascular-disease-risk-score/) — editing its spec, schema, or engine, regenerating derived artefacts, and running its verify gates. Use when implementing a change to this form's spec, SQL schema, front-end, back-end, or personas. For the repo-wide workflow, use form-examples-maintainer-skill instead."
---

# QRISK3 Cardiovascular Disease Risk Score — Maintainer Skill

Implementation-facing companion to `qrisk3-cardiovascular-disease-risk-score-skill` (this form's end-user concepts skill) and to `form-examples-maintainer-skill` (the repo-wide maintainer skill — read that one first for the golden rule, generators, and the full verify-gate catalogue). This skill is the one-form-scoped map.

## Directory layout

`forms/qrisk3-cardiovascular-disease-risk-score/` contains:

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

## Scoring engine

- **Input shape:** `Qrisk3Assessment` TypeScript type — the model inputs
  (demographics, lifestyle, cardiometabolic, history, medication) plus context,
  identification, and eligibility fields.
- **Output shape:** see spec §6. `tenYearRiskPercent`, `heartAge`, and
  `linearPredictor` are always `null`; `riskBand` is always `''`.
- **Engine files:** `types.ts`, `utils.ts`, `qrisk3-inputs.ts` (the list of inputs),
  `qrisk3-eligibility.ts` (eligibility and missing items), `qrisk3-grader.ts`,
  `flagged-issues.ts`.
- **Tests:** `qrisk3-grader.test.ts` — the withheld result, no statin advice,
  completeness, and the eligibility guards (age 24/25/84/85, established CVD, FH).

## Verify

```sh
bin/test-form qrisk3-cardiovascular-disease-risk-score
bin/test-sql-apply qrisk3-cardiovascular-disease-risk-score
bin/test-personas qrisk3-cardiovascular-disease-risk-score
bin/test-e2e --html qrisk3-cardiovascular-disease-risk-score
```

## See also

- [`../../AGENTS.md`](../../AGENTS.md) — this form's agent instructions.
- [`../../spec/index.md`](../../spec/index.md) — living domain spec.
- [`../../tasks.md`](../../tasks.md) — task tracking.
- [`../../../../AGENTS.md`](../../../../AGENTS.md) — repo-wide tool catalogue and verify gates.
