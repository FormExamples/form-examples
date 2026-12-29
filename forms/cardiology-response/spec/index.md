# Cardiology Response — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `cardiology-response`

## 1. Purpose

A UK NHS–aligned **cardiology response (consult reply)** that a cardiology
clinician completes in answer to a cardiology referral. It is the
**response/report counterpart** to [`cardiology-request`](../cardiology-request):
where the request captures *why* a patient should be seen and *how urgently*,
this form records *what the cardiology assessment found* and *what should happen
next*. It records the consultation type, the clinical summary and examination,
the investigations performed, the structured findings, the diagnosis, the key
left-ventricular ejection fraction measurement, the management plan and
follow-up, and critical-result communication — then computes a **four-axis
interpretation grade** (response classification, condition severity / structured
findings, response completeness, and follow-up urgency) plus a set of
safety-critical flags including an automatic **critical-result alert**. The
output is a structured cardiology response letter.

This form is the **response** half of the request/response pair, and mirrors the
repository's other clinician-driven result/response forms. It is completed by a
consultant cardiologist, cardiology registrar, or cardiology specialist nurse
rather than by the patient, and is aligned with NICE chest pain (CG95), chronic
heart failure (NG106), and the NHS e-Referral advice-and-guidance / counter-
referral model.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

See [`index.md`](../index.md) for the scoring instrument, ranges, and categories applicable to this form.

### Incomplete responses

A response with items missing must not say that nothing is wrong. This follows
[incomplete assessments](../../../spec/incomplete-assessment/index.md). A
conclusion of no abnormality rests on:

- clinical summary
- examination findings
- diagnosis (category or narrative)
- for a cardiac diagnosis, a structured finding (or LVEF below 50 %) behind it

While any of these is missing, no abnormality, severity none, routine follow-up
and the recommendation are withheld: each is empty, and shown as "Incomplete".
A critical result, a structured cardiac finding, an LVEF below 50 % or a
cardiac diagnosis is still classified at once, and is provisional ("at least").
A cardiac diagnosis alone gives no severity, so its severity and follow-up are
withheld until the finding behind it is recorded.

Inconclusive means that the response is complete, but its diagnosis category is
blank or "other" with no structured cardiac finding. A non-cardiac cause
checkbox alone cannot resolve that uncertainty. Leave severity empty for an
inconclusive response and recommend further investigation. Require a recognized
category or nonblank narrative for diagnosis. Unknown nonblank categories
require correction. Treat null, absent or whitespace-only text as unanswered.

LVEF is optional. A blank value contributes no finding. Accept only finite
numbers from 0 through 100, as in the SQL percentage constraint. Withhold
reassurance while a supplied measurement is invalid. Retain independent alerts.
Management plan and recommended follow-up affect the five-section completeness
score. Missing either leaves a supported classification intact but withholds
routine discharge, timeframe and no-action advice. The flag
`F-INCOMPLETE-RESPONSE-001` names the missing items.

When validating saved Svelte drafts, treat absent, null or non-text values
in required text fields as unanswered. Show the relevant field error.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (9 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

**Outputs.** A grading object emitted by the engine: scoring result (per the instrument named in §3), `firedRules[]`, `additionalFlags[]`, and a clinical / administrative report. Rendered as HTML in the browser, exported as PDF via the SvelteKit endpoint, and convertible to FHIR R5 Bundle, XML, JSON, CSV, or TSV.

## 5. Artefacts

Required artefacts and their current status:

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
| `back-end-with-axum-setup` | generated scaffold script |

Generated artefacts (XML, FHIR R5, Protocol Buffers, OpenAPI, Axum setup script) are never hand-edited; re-run the generators in [`/AGENTS.md`](../../../AGENTS.md) §Tools after schema changes.

## 6. Acceptance criteria

- `bin/test-form cardiology-response` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check cardiology-response` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `cardiology-response.front-end-with-html.v1` (HTML)
  - `cardiology-response.front-end-with-svelte.<id>.v1` (SvelteKit)
- Start over and switching response IDs remove obsolete fields such as
  `patientName` from the active record before it is saved again.

## 7. Compliance

Inherits the monorepo compliance baseline: MDCG 2019-11 Rev.1 (EU MDR), UK Medical Devices Regulations 2002, ISO/IEC/IEEE 26514:2022, UK MHRA Software and AI as a Medical Device. Form-specific classification (e.g. Class IIa where output drives clinical decisions) is recorded in [`index.md`](../index.md) and [`AGENTS.md`](../AGENTS.md) where it differs from the baseline.

## 8. References

- [`index.md`](../index.md) — form description and scoring details
- [`AGENTS.md`](../AGENTS.md) — agent instructions
- [`plan.md`](../plan.md) — implementation roadmap
- [`tasks.md`](../tasks.md) — task tracking
- [`/spec.md`](../../../spec.md) — system-level specification
- [`/AGENTS.md`](../../../AGENTS.md) — cross-cutting agent instructions
- [`../AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md) — Lily HTML contract
- [`../AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md) — Lily Svelte contract

## 9. Verify

```sh
bin/test-form cardiology-response
```

## Dashboard data

Load graded rows from `GET /api/cardiology-response/dashboard`. Use the
patient identifier and leave unavailable flag counts unknown. Show an empty
table for an empty list and label bundled examples before rendering them
if the request fails.
