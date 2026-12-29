# Endoscopy Test Request — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `endoscopy-test-request`

## 1. Purpose

A UK NHS–aligned **GI endoscopy procedure request (referral)** that a clinician
completes to request a gastrointestinal endoscopy for a patient. It records the
requested procedure, the clinical indication and specific question, ALARM
red-flag symptoms, FIT and haematinic results, anticoagulant / antiplatelet
medication, comorbidities, infection-control flags, the bowel-preparation and
sedation plan, and the requested urgency — then computes a **four-axis grading**
(appropriateness, cancer-pathway urgency, request completeness, and
pre-procedure risk) plus a set of safety-critical flags. The output is a vetting
report that supports the endoscopy unit's triage and booking decision.

This form is the GI-endoscopy counterpart to the repository's other
clinician-driven request forms. It is completed by a gastroenterologist,
endoscopist, GP, surgeon, or nurse-endoscopist rather than by the patient, and
is aligned with NICE NG12 suspected-cancer referral, NICE DG56 FIT triage, BSG /
ESGE anticoagulation guidance, ASA physical-status grading, and the ACR / ASGE
Appropriate Use Criteria.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

The engine grades each request on **four independent axes**, each citable to a
recognized body. Axes are orthogonal: a highly appropriate request can still be
incomplete, urgent, or high-risk.

| Axis | Instrument | Output |
| --- | --- | --- |
| **A. Appropriateness** | ACR Appropriateness Criteria / ASGE Appropriate Use Criteria / EPAGE (1–9 ordinal) | usually-appropriate (7–9) / may-be-appropriate (4–6) / usually-not-appropriate (1–3) |
| **B. Cancer-pathway urgency** | NICE NG12 / DG56 suspected-cancer rules | routine / urgent / two-week-wait / emergency (+ target timeframe, 2WW eligibility + rationale) |
| **C. Request completeness** | Mandatory-field checklist, indication + clinical question weighted highest | 0–100 % complete (+ missing fields) |
| **D. Pre-procedure risk** | Local bleeding points (0–13) and comorbidity points (0–9) + BSG/ESGE anticoagulant stratification | low / moderate / high (+ anticoagulant action) |

An acute red-flag (active GI bleeding, haemodynamic instability) **auto-escalates**
the triage tier to emergency regardless of the other axes. NICE NG12 / DG56
two-week-wait criteria escalate the tier to two-week-wait.

### Bleeding and comorbidity points

The points are a local count. They are not the Glasgow-Blatchford or Rockall score, and
the cut-offs are not validated. Neither published score can be worked out here, because
the form does not ask for urea, sex-specific haemoglobin, pulse, blood pressure, melaena,
syncope, or liver disease (Blatchford O. et al., *Lancet* 2000;356:1318–1321; Rockall T.A.
et al., *Gut* 1996;38:316–321). To calculate Glasgow-Blatchford, use
[`glasgow-blatchford-bleeding-score`](../../glasgow-blatchford-bleeding-score/).

| Finding | Bleeding points | Comorbidity points |
| --- | --- | --- |
| Haemoglobin below 100 / 120 / 130 g/L | 6 / 3 / 1 | – |
| GI bleeding | 2 | 1 |
| Anaemia | 1 | – |
| Age over 55 | – | 1 |
| Chronic kidney disease | 2 | 2 |
| NYHA class III or IV | 2 | 2 |
| ASA grade III / IV or V | – | 1 / 3 |

High: 7 or more bleeding points, or 5 or more comorbidity points. Moderate: 3 or more, or
2 or more. Otherwise low.

### Procedure / indication windows

| Procedure | Typical indications | Pathway notes |
| --- | --- | --- |
| OGD / gastroscopy | dyspepsia, GORD, dysphagia, upper-GI bleeding, iron-deficiency anaemia, Barrett's surveillance, H. pylori | Dysphagia or age ≥55 + weight loss → 2WW (NICE NG12) |
| Colonoscopy | rectal bleeding, change in bowel habit, positive FIT, IBD / polyp surveillance, anaemia | FIT ≥10 µg/g → suspected-cancer pathway (NICE DG56) |
| Flexible sigmoidoscopy | left-sided symptoms, rectal bleeding, distal surveillance | Limited to recto-sigmoid |
| ERCP | biliary obstruction, stones, strictures | Therapeutic; high bleeding risk if sphincterotomy |
| EUS | staging, pancreatic / subepithelial lesions | Often high-risk if sampling |
| Capsule | obscure GI bleeding, small-bowel survey | Patency capsule if stricture risk |

### Unanswered questions

A safety question that nobody answered is not a pass. The pre-procedure risk band depends on:

- the requested procedure
- haemoglobin, when GI bleeding or anaemia is ticked
- the anticoagulant agent, when the patient takes an anticoagulant
- the antiplatelet agent, when the patient takes one
- NYHA class
- ASA grade
- "All questions asked" (`comorbidities.screenComplete`): the clinician confirms that the red-flag, medicine and condition questions were asked, so that an unticked box means "no"

While any of these is open:

- The lowest band (`low`) is withheld: the band is `''`, shown as "Incomplete", and `R-RISK-INCOMPLETE`
  names the open questions.
- An answer that raises the band raises it at once. Below `high` it is shown as
  "At least" and `provisional` is true, because another answer could still raise it.
- The request is not accepted: "accept" becomes `query-referrer`.
- The `F-UNANSWERED-001` flag (high) lists the open questions.
- The anticoagulant action says "Not assessed" unless an identified agent already calls for one.

Appropriateness is not scored until the request says what is wanted and why: the score is
`null` and its band `''`. When no acute red-flag or NICE NG12/DG56 two-week-wait rule fires
and `triage.urgency` is blank, `triageTier` is withheld (`''`, shown as "Not graded", with
`R-URGENCY-UNSPECIFIED`) rather than defaulting to `routine`; any acute or 2WW rule still
escalates `triageTier` immediately. Whenever any mandatory booking field in Axis C
(`primaryIndication`, `clinicalQuestion`, `requestedProcedure`, patient name/NHS number/date
of birth, clinician name, referral date, requested urgency, or FIT for lower-GI indications)
is missing, `recommendation` becomes `query-referrer` and `F-INCOMPLETE-REQUEST-001` lists
the missing fields.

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
| `front-end-with-svelte` | SvelteKit + Lily (wizard + dashboard) |
| `back-end-with-axum` | Rust + Axum JSON API |
| `back-end-with-axum-setup` | generated scaffold script |

Generated artefacts (XML, FHIR R5, Protocol Buffers, OpenAPI, Axum setup script) are never hand-edited; re-run the generators in [`/AGENTS.md`](../../../AGENTS.md) §Tools after schema changes.

## 6. Acceptance criteria

- `bin/test-form endoscopy-test-request` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check endoscopy-test-request` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `endoscopy-test-request.front-end-with-html.v1` (HTML)
  - `endoscopy-test-request.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form endoscopy-test-request
```
