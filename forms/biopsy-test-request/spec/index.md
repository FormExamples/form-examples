# Biopsy Test Request — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `biopsy-test-request`

## 1. Purpose

A UK NHS–aligned **tissue-biopsy procedure / pathology request (referral)** that
a clinician completes to request a diagnostic biopsy for a patient. It records
the requested procedure (biopsy site, method, laterality), the clinical
indication and specific question, the lesion description, the patient's bleeding
and coagulation status (anticoagulants, antiplatelets, INR, platelet count,
bleeding disorder, immunosuppression), and the requested urgency — then computes
a **four-axis grading** (appropriateness, periprocedural bleeding risk, request
completeness, and urgency / cancer-pathway triage) plus a set of safety-critical
flags. The output is a vetting report that supports the pathology / interventional
department's triage and booking decision.

This form is the tissue-diagnostics counterpart to the repository's other
clinician-driven request forms. It is completed by a pathologist, surgeon,
radiologist, gastroenterologist, dermatologist, oncologist, or GP rather than by
the patient, and is aligned with the ACR Appropriateness Criteria, RCR / RCPath
biopsy guidance, BSG / ESGE periprocedural antithrombotic guidance, and NICE
NG12 suspected-cancer recognition and referral.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

The engine grades each request on **four independent axes**, each citable to a
recognized body. Axes are orthogonal: a highly appropriate request can still be
high bleeding-risk, incomplete, or urgent.

| Axis | Instrument | Output |
| --- | --- | --- |
| **A. Appropriateness** | ACR Appropriateness Criteria (1–9 ordinal) / RCR–RCPath biopsy guidance | usually-appropriate (7–9) / may-be-appropriate (4–6) / usually-not-appropriate (1–3) |
| **B. Bleeding risk** | BSG / ESGE & BSIR periprocedural antithrombotic stratification | low / moderate / high (+ anticoagulant action) |
| **C. Request completeness** | Mandatory-field checklist, indication + clinical question weighted highest | 0–100 % complete (+ missing fields) |
| **D. Urgency / cancer pathway** | NICE NG12 suspected-cancer & escalation rules | routine / urgent / two-week-wait / emergency (+ target timeframe, 2WW eligibility) |

A suspected-malignancy or cancer-staging indication makes the request
**two-week-wait eligible** and escalates the triage tier. A high bleeding-risk
combination (anticoagulant / antiplatelet on board, raised INR, low platelets,
or a known bleeding disorder) drives the bleeding-risk axis and an explicit
periprocedural anticoagulant action.

### Biopsy site, method, and indication

| Biopsy site | Typical method | Common indication |
| --- | --- | --- |
| Skin | punch / excision / incision | suspected-malignancy, characterize-lesion |
| Breast | core-needle / fine-needle-aspiration | suspected-malignancy, cancer-staging |
| Lymph node | core-needle / excision / fine-needle-aspiration | lymphadenopathy, cancer-staging |
| Liver | core-needle / image-guided | characterize-lesion, transplant-monitoring |
| Kidney | core-needle / image-guided | inflammatory-disease, transplant-monitoring |
| Prostate | core-needle / image-guided | suspected-malignancy |
| Lung | core-needle / image-guided | suspected-malignancy, suspected-infection |
| Bone marrow | core-needle / aspiration | suspected-malignancy, characterize-lesion |
| GI tract | endoscopic | suspected-malignancy, inflammatory-disease |
| Thyroid | fine-needle-aspiration / image-guided | characterize-lesion, suspected-malignancy |
| Soft tissue | core-needle / image-guided / incision | suspected-malignancy, characterize-lesion |

### Unanswered questions

A safety question that nobody answered is not a pass. The bleeding-risk band depends on:

- INR and platelet count, unless the site is skin, breast, thyroid, or bone marrow
- "All questions asked" (`bleeding.screenComplete`): the clinician confirms that the bleeding-risk questions were asked, so that an unticked box means "no"

The four exempt sites allow both numbers to be blank. A recorded raised
finding still counts at any site. Use finite, non-negative numbers, including
numeric strings from imports. A missing or malformed required number leaves
the screen open. Confirmation requires an explicit true value.

While any of these is open:

- The lowest band (`low`) is withheld: the band is `''`, shown as "Incomplete", and `R-BLEED-INCOMPLETE`
  names the open questions.
- An answer that raises the band raises it at once. Below `high` it is shown as
  "At least" and `provisional` is true, because another answer could still raise it.
- The request is not accepted: "accept" becomes `query-referrer`.
- The `F-UNANSWERED-001` flag (high) lists the open questions.
- The anticoagulant action says "Not assessed" unless an answer already calls for one.

Appropriateness is not scored until the request says what is wanted and why: the score is
`null` and its band `''`. The triage tier `routine` on a blank request is the default queue,
not a finding.

### Booking

The weighted percentage cannot substitute for the fields both wizards mark
required. Before offering `accept`, require the requesting clinician's name,
the patient's given and family names, site, method, indication, clinical
question and requested urgency. Blank or whitespace-only fields lead to
`query-referrer` and a flag naming the omissions. Use the existing indication
and clinical question flags and `F-INCOMPLETE-REQUEST-001` for the rest.
Keep raised triage and bleeding results independent of this decision.
Lesion description, NHS number, birth date and referral date still affect
weighted completeness. No one of these alone prevents booking.

Source for the four exempt sites: the Society of Interventional Radiology does not
routinely recommend an INR or a platelet count before low-risk procedures, which
include superficial biopsies (breast, thyroid, bone marrow), and does before
high-risk ones, which include solid-organ and deep biopsies (Patel I.J. et al.,
[*J Vasc Interv Radiol* 2019;30:1168–1184](https://doi.org/10.1016/j.jvir.2019.04.017),
Table 3). It also lists palpable lymph-node and soft-tissue biopsies as low risk, but
this form does not ask whether the lesion is superficial, so it asks for both tests there.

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

- `bin/test-form biopsy-test-request` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check biopsy-test-request` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `biopsy-test-request.front-end-with-html.v1` (HTML)
  - `biopsy-test-request.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form biopsy-test-request
```
