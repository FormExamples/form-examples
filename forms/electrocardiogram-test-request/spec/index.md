# Electrocardiogram Test Request — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `electrocardiogram-test-request`

## 1. Purpose

A UK NHS–aligned **electrocardiogram (ECG) test request (referral)** that a
clinician completes to request a cardiac ECG examination for a patient. It
records the requested ECG type, the clinical indication and specific question,
relevant cardiac history and medications, symptoms and red flags, and the
requested urgency — then computes a **four-axis grading** (appropriateness,
urgency, request completeness, and clinical priority) plus a set of
safety-critical flags. The output is a vetting report that supports the cardiac
physiology department's triage and booking decision.

This form is the cardiology-diagnostics counterpart to the repository's other
clinician-driven request forms. It is completed by a cardiologist, GP, hospital
doctor, nurse, physiologist, or emergency physician rather than by the patient,
and is aligned with AHA/ACC ECG-use guidance and NICE chest-pain (CG95) and
acute coronary syndrome (ACS) pathways.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

The engine grades each request on **four independent axes**, each citable to a
recognized body. Axes are orthogonal: a highly appropriate request can still be
incomplete or urgent.

| Axis | Instrument | Output |
| --- | --- | --- |
| **A. Appropriateness** | AHA/ACC ECG-use guidance + indication match (1–9 ordinal) | usually-appropriate (7–9) / may-be-appropriate (4–6) / usually-not-appropriate (1–3) |
| **B. Urgency** | Red-flag escalation (NICE CG95 / ACS pathway) | triage tier routine / urgent / emergency (+ target timeframe) |
| **C. Request completeness** | Mandatory-field checklist, indication + clinical question weighted highest | 0–100 % complete (+ missing fields) |
| **D. Clinical priority** | Composite acuity band | low / moderate / high |

Any red flag — suspected ACS, active chest pain, syncope, or suspected VT —
**auto-escalates** the triage tier and clinical priority regardless of the other
axes. Suspected ACS or active chest pain implies an **emergency, same-hour**
12-lead ECG.

### ECG type and indication matching

| ECG type | Typical indications | Notes |
| --- | --- | --- |
| Resting 12-lead | chest pain, suspected MI/ACS, pre-operative, hypertension, screening | Fastest, first-line; same-hour for suspected ACS (NICE CG95) |
| Exercise stress | suspected stable angina, exercise-induced symptoms | Increasingly superseded by imaging; check local pathway |
| Ambulatory Holter 24h | palpitations, suspected arrhythmia (≥ daily) | Continuous capture for frequent symptoms |
| Ambulatory 48h | palpitations, suspected arrhythmia (every 1–2 days) | Longer continuous capture |
| Event recorder | infrequent palpitations / syncope | Patient-triggered for sporadic symptoms |

### Unanswered questions

A safety question that nobody answered is not a pass. The clinical-priority band depends on:

- the primary indication
- known arrhythmia ("none" is an answer)
- "All questions asked" (`symptoms.screenComplete`): the clinician confirms that the symptom and red-flag questions were asked, so that an unticked box means "no"

While any of these is open:

- The lowest band (`low`) is withheld: the band is `''`, shown as "Incomplete", and `R-PRIORITY-INCOMPLETE`
  names the open questions.
- An answer that raises the band raises it at once. Below `high` it is shown as
  "At least" and `provisional` is true, because another answer could still raise it.
- The request is not accepted: "accept" becomes `query-referrer`.
- The `F-UNANSWERED-001` flag (medium) lists the open questions.

Appropriateness is not scored until the request says what is wanted and why: the score is
`null` and its band `''`. The triage tier `routine` on a blank request is the default queue,
not a finding.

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

- `bin/test-form electrocardiogram-test-request` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check electrocardiogram-test-request` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `electrocardiogram-test-request.front-end-with-html.v1` (HTML)
  - `electrocardiogram-test-request.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form electrocardiogram-test-request
```
