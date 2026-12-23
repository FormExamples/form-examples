# Toxicology Test Request — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `toxicology-test-request`

## 1. Purpose

A UK NHS–aligned **toxicology / poisons / therapeutic-drug-level blood-test
request (referral)** that a clinician completes to request one or more
toxicology assays — paracetamol, salicylate, alcohol, drugs-of-abuse screen,
lithium, digoxin, antiepileptic drug levels, carboxyhaemoglobin, heavy metals,
or a named specific drug level. It records the requested assays, the clinical
indication, the suspected agent and ingestion timing, whether the exposure is a
deliberate overdose, and the requested urgency — then computes a **four-axis
grading** (appropriateness, ingestion-timing validity, request completeness,
and triage priority) plus a set of safety-critical flags. The output is a
vetting report that supports the laboratory's and toxicology team's triage
decision.

This form is the clinical-toxicology counterpart to the repository's other
clinician-driven request forms (it shares the multi-test-as-booleans pattern
with **blood test request**). It is completed by a GP, hospital doctor,
emergency physician, toxicologist, or nurse rather than by the patient, and is
aligned with TOXBASE / NPIS guidance, MHRA paracetamol-overdose management
(treatment nomogram interpretable only at ≥ 4 h post-ingestion), and RCEM
toxicology best-practice guidance.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

The engine grades each request on **four independent axes**. Axes are
orthogonal: a highly appropriate request can still be mistimed, incomplete, or
require stat handling.

| Axis | Instrument | Output |
| --- | --- | --- |
| **A. Appropriateness** | TOXBASE / NPIS indication-to-assay match (1–9 ordinal) | usually-appropriate (7–9) / may-be-appropriate (4–6) / usually-not-appropriate (1–3) |
| **B. Timing** | Ingestion-time validity (e.g. paracetamol nomogram ≥ 4 h) | ok / caution / invalid |
| **C. Completeness** | Mandatory-field checklist, clinical details weighted highest | 0–100 % complete (+ missing fields) |
| **D. Triage** | Acuity-escalation rules | routine / urgent / stat (+ target timeframe) |

A deliberate overdose or a symptomatic patient **auto-escalates** the triage
tier to `stat` regardless of the other axes.

> **Note on the 1–9 scale.** There is no single published toxicology-ordering
> appropriateness score. The 1–9 axis here is anchored on TOXBASE / NPIS
> indication-to-assay match and ingestion-timing validity, and is treated as
> clinical decision support, not a validated instrument.

### Timing validity (Axis B)

| Band | Meaning |
| --- | --- |
| ok | Assay can be interpreted at the stated ingestion time |
| caution | Borderline or serial sampling advisable (e.g. staggered ingestion) |
| invalid | Cannot be interpreted — e.g. paracetamol level taken < 4 h post-ingestion (UK nomogram starts at 4 h / 100 mg/L) |

### Unanswered questions

A safety question that nobody answered is not a pass. The timing band depends on:

- at least one assay
- the time since ingestion

While any of these is open:

- The lowest band (`ok`) is withheld: the band is `''`, shown as "Incomplete", and `R-TIMING-INCOMPLETE`
  names the open questions.
- An answer that raises the band raises it at once. Below `invalid` it is shown as
  "At least" and `provisional` is true, because another answer could still raise it.
- The request is not accepted: "accept" becomes `query-referrer`.
- The `F-UNANSWERED-001` flag (medium) lists the open questions.

Appropriateness is not scored until the request says what is wanted and why: the score is
`null` and its band `''`. A request with no test selected is different: it is
"usually not appropriate", because there is nothing to process. The triage tier `routine` on a blank request is the default queue,
not a finding.

A `stat` request is the exception to "not accepted": testing must not wait for the
answer, so the recommendation stands and the flag asks for the time of ingestion.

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
| `front-end-with-html` | HTML + Lily (wizard + dashboard) — not implemented |
| `front-end-with-svelte` | SvelteKit (wizard + dashboard) — not implemented |
| `back-end-with-axum` | Rust + Axum JSON API |
| `back-end-with-axum-setup` | generated scaffold script |

Generated artefacts (XML, FHIR R5, Protocol Buffers, OpenAPI, Axum setup script) are never hand-edited; re-run the generators in [`/AGENTS.md`](../../../AGENTS.md) §Tools after schema changes.

## 6. Acceptance criteria

- `bin/test-form toxicology-test-request` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check toxicology-test-request` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `toxicology-test-request.front-end-with-html.v1` (HTML)
  - `toxicology-test-request.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form toxicology-test-request
```
