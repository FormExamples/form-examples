# Blood Donation Assessment — front-end (SvelteKit)

SvelteKit 2 + Svelte 5 runes + Tailwind CSS 4, Lily Design System Svelte
headless component contract, Lily DataGrid dashboard. Vitest for unit tests.

Consolidated front-end: a single continuous ten-step donor questionnaire plus
a clinician dashboard. The shared pure scoring engine applies the JPAC Donor
Selection Guidelines (DSG) used by UK NHSBT to determine donor eligibility
(eligible / temporarily deferred / permanently deferred), the deferral window,
and clinician-facing flagged issues.

## Routes

- `/` — welcome page (purpose, spec, docs, links to form and dashboard)
- `/blood-donation-assessments` — Lily DataGrid clinician dashboard
- `/blood-donation-assessments/new` — new donor questionnaire (wizard)
- `/blood-donation-assessments/[id]` — edit a donor questionnaire
- `/blood-donation-assessments/[id]/report` — eligibility report
- The report page builds its PDF in the browser (`src/lib/report/pdf-client.ts`).

See parent [`../index.md`](../index.md) for the form specification.
