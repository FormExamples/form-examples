# Lumbar Puncture Test Request — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `lumbar-puncture-test-request`

## 1. Purpose

A UK NHS–aligned **lumbar puncture (LP) request (referral)** that a clinician
completes to request cerebrospinal fluid (CSF) sampling and/or manometry
(opening-pressure measurement) for a patient. It records the procedure intent,
the clinical indication and specific question, raised-intracranial-pressure and
bleeding-risk safety screening, the opening-pressure requirement, and the
requested urgency — then computes a **four-axis grading** (appropriateness,
safety / contraindication, request completeness, and triage priority) plus a set
of safety-critical flags. The output is a vetting report that supports the
neurology / acute-medicine team's triage and scheduling decision.

This form is the neurology-procedure counterpart to the repository's other
clinician-driven request forms. It is completed by a neurologist, hospital
doctor, GP, anaesthetist, or emergency physician rather than by the patient, and
is aligned with NICE NG240 (bacterial meningitis / meningococcal disease),
subarachnoid-haemorrhage / CSF-xanthochromia guidance, and Association of
British Neurologists guidance on LP safety in anticoagulation and raised
intracranial pressure.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

The engine grades each request on **four independent axes**, each citable to a
recognized body. Axes are orthogonal: a highly appropriate request can still be
unsafe (needing imaging or coagulation correction first) or incomplete.

| Axis | Instrument | Output |
| --- | --- | --- |
| **A. Appropriateness** | Indication match (1–9 ordinal) | usually-appropriate (7–9) / may-be-appropriate (4–6) / usually-not-appropriate (1–3) |
| **B. Safety / contraindication** | Raised-ICP imaging rule, coagulation / antithrombotic, thrombocytopenia, local infection | ok / caution / contraindicated |
| **C. Request completeness** | Mandatory-field checklist; indication + clinical question weighted highest | 0–100 % complete (+ missing fields) |
| **D. Triage priority** | Red-flag escalation rules | routine / urgent / emergency (+ target timeframe) |

Suspected meningitis or suspected subarachnoid haemorrhage **auto-escalates** the
triage tier to **emergency** regardless of the other axes.

### Unanswered questions

A safety question that nobody answered is not a pass. The contraindication band depends on:

- "All questions asked" (`bleeding.screenComplete`): the clinician confirms that the neurological and bleeding safety questions were asked, so that an unticked box means "no"
- `bleeding.anticoagulantAgent` when `bleeding.takingAnticoagulant` is ticked
- `bleeding.antiplateletAgent` when `bleeding.takingAntiplatelet` is ticked
- non-negative numeric values when `bleeding.inr` or `bleeding.plateletCount` is recorded

While any of these is open:

- The lowest band (`ok`) is withheld: the band is `''`, shown as "Incomplete", and `R-SAFETY-INCOMPLETE`
  names the open questions.
- An answer that raises the band raises it at once. Below `contraindicated` it is shown as
  "At least" and `provisional` is true, because another answer could still raise it.
- The request is not accepted: "accept" becomes `query-referrer`.
- The `F-UNANSWERED-001` flag (high) lists the open questions.

Suspected raised intracranial pressure (`suspectedRaisedIntracranialPressure`,
`focalNeurologicalSigns`, or `reducedConsciousness`) requires a reassuring CT
head (`ctHeadStatus === 'done-normal'`); any other status (including blank,
`not-required`, `awaited`, or `done-abnormal`) is contraindicated
(`R-SAFETY-RAISED-ICP-NO-IMAGING` and `F-RAISED-ICP-NEEDS-IMAGING-001`).

Appropriateness is not scored until the request says what is wanted and why: the score is
`null` and its band `''`. Every mandatory Axis C booking field
(`completenessPercent === 100`) is required before the request recommends
`accept`; missing mandatory fields yield `query-referrer` while preserving
`reject` and urgent/emergency triage escalations. The triage tier `routine` on
a blank request is the default queue, not a finding.

INR and platelet count are not on the list. The Association of British Neurologists
[guidance on lumbar puncture](https://cdn.ymaws.com/www.theabn.org/resource/collection/555C7771-1AAB-41AE-AE28-211E01D3F838/26-10-ABN-LP-guidance-CORRECTION-OCT26.pdf)
(October 2026) asks for a platelet count when there are risk factors or systemic
illness, and a coagulation screen only when there are risk factors. A recorded result
outside its limits still raises the band.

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

- `bin/test-form lumbar-puncture-test-request` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check lumbar-puncture-test-request` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `lumbar-puncture-test-request.front-end-with-html.v1` (HTML)
  - `lumbar-puncture-test-request.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form lumbar-puncture-test-request
```
