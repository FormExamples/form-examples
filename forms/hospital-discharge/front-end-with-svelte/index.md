# Hospital Discharge — consolidated front-end (SvelteKit)

SvelteKit 2 + Svelte 5 runes + Tailwind CSS 4. Vitest for unit tests.

A continuous single-page hospital discharge-summary wizard and a Lily
DataGrid clinician dashboard, sharing one pure validation engine.

## Routes

- `/` — welcome page
- `/hospital-discharges` — clinician dashboard (Lily DataGrid)
- `/hospital-discharges/new` and `/hospital-discharges/[id]` — discharge wizard
- `/hospital-discharges/[id]/report` — completeness report
- The report page builds its PDF in the browser (`src/lib/report/pdf-client.ts`).

## Engine

NICE NG27 Discharge Summary Completeness Validation. The engine
(`src/lib/engine/`) runs every mandatory and optional rule, classifies the
summary as **Complete**, **Partial**, or **Incomplete**, and detects
safety-critical flags (medication-reconciliation gaps, date anomalies,
pending investigations without a chase plan, etc.).

See parent [`../index.md`](../index.md) for the full form specification.
