---
name: waterlow-pressure-ulcer-risk-assessment-maintainer-skill
description: "Implementation workflow for maintaining and extending the Waterlow Pressure Ulcer Risk Assessment form (forms/waterlow-pressure-ulcer-risk-assessment/) — editing its spec, schema, or engine, regenerating derived artefacts, and running its verify gates. Use when implementing a change to this form's spec, SQL schema, front-end, back-end, or personas. For the repo-wide workflow, use form-examples-maintainer-skill instead."
---

# Waterlow Pressure Ulcer Risk Assessment — Maintainer Skill

Implementation-facing companion to `waterlow-pressure-ulcer-risk-assessment-skill` (this form's end-user concepts skill) and to `form-examples-maintainer-skill` (the repo-wide maintainer skill — read that one first for the golden rule, generators, and the full verify-gate catalogue). This skill is the one-form-scoped map.

## Directory layout

`forms/waterlow-pressure-ulcer-risk-assessment/` contains:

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

- **Input shape:** `WaterlowAssessment` TypeScript type — the core category and
  special-risk enum inputs plus context and identification fields.
- **Output shape:**
  ```ts
  gradeWaterlow(data: WaterlowAssessment): {
    buildPoints: number;
    skinPoints: number;
    sexPoints: number;
    agePoints: number;
    continencePoints: number;
    mobilityPoints: number;
    tissueMalnutritionPoints: number;
    neurologicalDeficitPoints: number;
    majorSurgeryTraumaPoints: number;
    medicationPoints: number;
    nutritionPoints: number;
    answeredPoints: number;
    waterlowScore: number | null;
    riskBand: 'low' | 'at-risk' | 'high' | 'very-high' | '';
    provisional: boolean;
    unansweredCategories: string[];
    contributingCategories: ContributingCategory[];
    flaggedIssues: FlaggedIssue[];
  }
  ```
- **Algorithm:** additive weighted sum. Each category adds the points of its chosen
  options; skin, mobility, tissue malnutrition, and surgery accept several. The
  malnutrition screening score is part of the total, which selects the band via
  `≥ 20 → very-high`, `≥ 15 → high`, `≥ 10 → at-risk`, else `low`. With a category
  blank there is no total and `low` is withheld. See spec §4.
- **Engine files:** `types.ts`, `utils.ts`, `waterlow-rules.ts`,
  `waterlow-grader.ts`, `flagged-issues.ts`.
- **Tests:** `waterlow-grader.test.ts`, `waterlow-rules.test.ts` — cover each
  band boundary (9/10, 14/15, 19/20) and every category's point mapping.

## Verify

```sh
bin/test-form waterlow-pressure-ulcer-risk-assessment
bin/test-sql-apply waterlow-pressure-ulcer-risk-assessment
bin/test-personas waterlow-pressure-ulcer-risk-assessment
bin/test-e2e --html waterlow-pressure-ulcer-risk-assessment
```

## See also

- [`../../AGENTS.md`](../../AGENTS.md) — this form's agent instructions.
- [`../../spec/index.md`](../../spec/index.md) — living domain spec.
- [`../../tasks.md`](../../tasks.md) — task tracking.
- [`../../../../AGENTS.md`](../../../../AGENTS.md) — repo-wide tool catalogue and verify gates.
