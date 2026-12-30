# Nursing Care Plan — SvelteKit front-end (wizard + dashboard)

SvelteKit 2 + Svelte 5 runes + Tailwind CSS 4. Vitest for unit tests. SVAR
DataGrid for the dashboard. Lily Design System (Svelte headless) component
contract.

See the form root [`../index.md`](../index.md) and [`../AGENTS.md`](../AGENTS.md)
for the care-plan specification and completeness engine. Lily Svelte headless
conventions: [`../../AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md).

This is a MULTI-TABLE relational form: a parent care-plan header plus a repeating
`problems[]` list, each problem carrying nested `goals[]` and `interventions[]`
arrays and an inline evaluation (the ADPIE nursing process).

## Layout

- `src/lib/engine/` — pure engine (`types.ts`, `utils.ts`,
  `nursing-care-plan-rules.ts`, `nursing-care-plan-grader.ts`,
  `flagged-issues.ts`) + `nursing-care-plan-grader.test.ts`.
- `src/lib/stores/assessment.svelte.ts` — id-keyed Svelte 5 store, localStorage
  persistence, in-place `deepAssign` deep-merge, `createDefaultAssessment()`.
- `src/lib/components/ui/ListEditor.svelte` — generic repeating one-to-many row
  editor driving the problem list and each problem's nested goal / intervention
  lists.
- `src/lib/components/steps/` — `StepNName.svelte` (1-indexed) wizard sections.
- `src/lib/components/ui/` — Lily Svelte headless component set.
- `src/lib/config/` — `steps.ts`, `themes.ts`.
- `src/lib/data/sample-reports.ts` — sample records + engine-derived rows.
- `src/lib/report/pdf-builder.ts` — `pdfmake` document.
- `src/routes/nursing-care-plans/` — RESTful routes:
  `/<plural>/` (dashboard, `ssr = false`) + `/<plural>/[id]` (wizard) +
  `/<plural>/[id]/report` (with a PDF built in the browser).

## Conventions

- Empty string `''` for unanswered text / enum fields; `null` for numeric; `[]`
  for the problems list and each problem's goal / intervention lists.
- camelCase property names in TypeScript.
- Step components named `StepNName.svelte` (1-indexed).
- Store submit-time validation + `ErrorSummary`; `Form.svelte` carries
  `novalidate` (native constraint validation must not block submit).
- Full Lily token migration — no hardcoded palette classes.
- This is a documentation-and-completeness form: the engine derives a completeness
  class / plan STATUS and a percent, not a numeric score.

## Verify

```sh
pnpm run check && pnpm run build && pnpm exec vitest run
```
