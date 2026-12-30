# Caprini VTE — SvelteKit front-end (form + dashboard)

SvelteKit 2 + Svelte 5 runes + Tailwind CSS 4. Vitest for unit tests. SVAR
DataGrid for the dashboard. Lily Design System (Svelte headless) component
contract.

See the form root [`../index.md`](../index.md) and [`../AGENTS.md`](../AGENTS.md)
for the Caprini specification and scoring engine. Lily Svelte headless
conventions: [`../../AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md).

## Layout

- `src/lib/engine/` — pure scoring engine (`types.ts`, `utils.ts`,
  `caprini-rules.ts`, `caprini-grader.ts`, `flagged-issues.ts`) +
  `caprini-grader.test.ts`.
- `src/lib/stores/assessment.svelte.ts` — id-keyed Svelte 5 store, localStorage
  persistence, in-place `deepAssign` deep-merge, `createDefaultAssessment()`.
- `src/lib/components/steps/` — `StepNName.svelte` (1-indexed) wizard sections.
- `src/lib/components/ui/` — Lily Svelte headless component set.
- `src/lib/config/` — `steps.ts`, `themes.ts`.
- `src/lib/data/sample-reports.ts` — sample records + engine-derived dashboard rows.
- `src/lib/report/pdf-builder.ts` — `pdfmake` document.
- `src/routes/caprini-venous-thromboembolism-risk-assessments/` — RESTful
  routes: `/<plural>/` (dashboard, `ssr = false`) + `/<plural>/[id]` (wizard) +
  `/<plural>/[id]/report` (with a PDF built in the browser).

## Scoring engine

Additive: sum the age-band weight plus the fixed weight (1/2/3/5) of every fired
yes/no factor. The total maps to a risk band (0 very-low, 1-2 low, 3-4 moderate,
>= 5 high) and a prophylaxis recommendation. A high bleeding risk downgrades any
pharmacological recommendation to mechanical and raises a contraindication flag.
The total and a very low or low band are withheld until every scored item is answered. Flags:
high VTE risk (score >= 5), bleeding contraindication, prior VTE, known
thrombophilia, incomplete assessment. See spec §4-§5.

## Conventions

- Empty string `''` for unanswered text / enum fields; `null` for numeric.
- camelCase property names in TypeScript.
- Store submit-time validation + `ErrorSummary`; `Form.svelte` carries
  `novalidate` (native constraint validation must not block submit).
- Full Lily token migration — no hardcoded palette classes.

## Verify

```sh
pnpm run check && pnpm run build && pnpm exec vitest run
```
