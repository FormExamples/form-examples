# UK NHS England Medical Exemption Certificate (FP92A) — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `united-kingdom-nhs-england-medical-exemption-certificate`

## 1. Purpose

A digital implementation of the **FP92A** application form completed by a UK
doctor (or other health professional with access to the patient's medical
records) to apply for a **Medical Exemption (MedEx) Certificate** for NHS
prescription charges in England.

A valid MedEx certificate entitles the holder to **free NHS prescriptions** for
five years (renewable). Eligibility is restricted to the closed list of
qualifying medical conditions defined by the NHS Business Services Authority
(NHSBSA). The decision is binary — eligible or not eligible — and is determined
entirely by clinical attestation against one or more of the listed conditions.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Eligibility rules

There is no score. `evaluateFp92a(data)` decides one application.

**Each selected condition** is `confirmed`, `excluded`, or `needs-detail`,
according to the published wording:

| Condition | Confirmed when | Excluded when |
| --- | --- | --- |
| Permanent fistula | site and appliance or dressing given | — |
| Hypoadrenalism | specific substitution therapy is essential | it is not |
| Diabetes insipidus, other hypopituitarism | selected | — |
| Diabetes mellitus | treatment is more than diet | treated by diet alone |
| Hypoparathyroidism, myasthenia gravis | selected | — |
| Myxoedema | thyroid hormone replacement is needed | it is not |
| Epilepsy | continuous anticonvulsive therapy is needed | it is not |
| Continuing physical disability | cannot go out without help, and permanent | either answer is "no" |
| Cancer | treatment phase given and histology confirmed | — |

Any other state is `needs-detail`. Asking for confirmed histology is this
form's own rule; the published wording does not ask for it.

**Required parts** (`missingItems`): practitioner name, registration body and
number, practice name, date of completion, patient name, date of birth, address
and postcode, 10-digit NHS number, full-time education when aged 16 to 18,
pregnancy status unless sex is male, confirmed access to the medical records, and
the practitioner's signature.

**Outcome**, first match wins:

1. Pregnant or within 12 months after birth (`redirectTo` `FW8`), or aged under
   16, 60 or over, or 16 to 18 in full-time education (`age-exemption`):
   `ineligible`, because the patient has another route.
2. At least one confirmed condition: `eligible` when no required part is missing,
   otherwise `''`, shown as "Incomplete". An unsigned application is never
   called eligible.
3. A condition needs detail: `requires-clarification`.
4. Only excluded conditions: `ineligible`.
5. No condition selected: `ineligible` when no required part is missing,
   otherwise `''`, "Incomplete".

One confirmed condition is enough: an excluded condition on the same form is
reported but does not cancel it. `validFrom` is the date of completion and
`validUntil` five years later, only when eligible.

**Rule IDs.** `FP92A-COMP-*` (missing part, high), `FP92A-DISQ-*` (exclusion,
high), `FP92A-REDIRECT-*` (pregnancy high, age medium), `FP92A-DETAIL-*`
(detail missing, medium), `FP92A-RENEWAL-*` (medium), `FP92A-ELIG-*` (low).

| Flag | Priority |
| --- | --- |
| `FLAG-MISSING-NHS-NUMBER`, `FLAG-MISSING-SIGNATURE` | high |
| `FLAG-DIET-ONLY-DIABETES`, `FLAG-TEMPORARY-DISABILITY` | high |
| `FLAG-PREGNANCY-FW8` | high |
| `FLAG-AGE-EXEMPTION-60-PLUS`, `-UNDER-16`, `-16-18-EDUCATION` | medium |
| `FLAG-ACTIVE-CERTIFICATE-EXISTS` | medium |
| `FLAG-CONDITION-DETAIL` | medium |
| `FLAG-INCOMPLETE` (names the missing parts) | medium |

Both front-ends hold the same flat object, one key per question
(`emptyApplication()`).

**Source.** NHS Business Services Authority, knowledge base article KA-03753,
list of conditions for a medical exemption certificate; Regulations 2015
(SI 2015/570). See `doc/regulatory-framework.md`.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (11 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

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

- `bin/test-form united-kingdom-nhs-england-medical-exemption-certificate` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check united-kingdom-nhs-england-medical-exemption-certificate` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `united-kingdom-nhs-england-medical-exemption-certificate.front-end-with-html.v1` (HTML)
  - `united-kingdom-nhs-england-medical-exemption-certificate.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form united-kingdom-nhs-england-medical-exemption-certificate
```
