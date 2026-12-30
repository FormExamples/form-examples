# Body Mass Index and Body Surface Area Calculator — SvelteKit front-end (form + dashboard)

SvelteKit 2 + Svelte 5 runes + Tailwind CSS 4. Vitest for unit tests. SVAR
DataGrid for the dashboard. Lily Design System (Svelte headless) component
contract.

See the form root [`../index.md`](../index.md) and [`../AGENTS.md`](../AGENTS.md)
for the BMI/BSA specification and calculation engine. Lily Svelte headless
conventions: [`../../AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md).

## Layout

- `src/lib/engine/` — pure calculation engine (`types.ts`, `utils.ts`,
  `bmi-bsa-rules.ts`, `bmi-bsa-grader.ts`, `flagged-issues.ts`) +
  `bmi-bsa-grader.test.ts`.
- `src/lib/stores/assessment.svelte.ts` — id-keyed Svelte 5 store, localStorage
  persistence, in-place `deepAssign` deep-merge, `createDefaultAssessment()`.
- `src/lib/components/steps/` — `StepNName.svelte` (1-indexed) wizard sections.
- `src/lib/components/ui/` — Lily Svelte headless component set.
- `src/lib/config/` — `steps.ts`, `themes.ts`.
- `src/lib/data/sample-reports.ts` — sample records + engine-derived dashboard rows.
- `src/lib/report/pdf-builder.ts` — `pdfmake` document.
- `src/routes/body-mass-index-and-body-surface-area-calculators/` — RESTful routes:
  `/<plural>/` (dashboard, `ssr = false`) + `/<plural>/[id]` (wizard) +
  `/<plural>/[id]/report` (with a PDF built in the browser).

## Calculation engine

Formula-based (not additive): `BMI = weightKg ÷ (heightCm ÷ 100)²`,
`BSA (Mosteller) = √((heightCm × weightKg) ÷ 3600)`, and
`BSA (Du Bois) = 0.007184 × heightCm^0.725 × weightKg^0.425`, computed only when
both inputs are present and positive. The unrounded BMI drives WHO banding and
every flag threshold; the rounded values are display-only (BMI 1 dp, BSA 2 dp).
Severe obesity (≥ 40) and underweight (< 18.5) raise high-priority flags; the
Asian action points (≥ 23, ≥ 27.5) are recorded when ancestry is Asian.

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
