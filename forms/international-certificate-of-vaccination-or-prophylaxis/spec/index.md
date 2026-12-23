# International Certificate of Vaccination or Prophylaxis (ICVP) — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `international-certificate-of-vaccination-or-prophylaxis`

## 1. Purpose

An implementation of the WHO model **International Certificate of Vaccination
or Prophylaxis** ("yellow card"), the official document used under the
**International Health Regulations 2005, Annex 6** to record vaccinations or
prophylactic treatments that are required for international travel.

The certificate is issued by an authorized vaccination centre on behalf of a
**vaccinee** (traveller). It is validated by the **handwritten signature** of a
supervising clinician and the **uniform stamp** of the administering centre.
Yellow fever vaccination is currently the only vaccination that may be
required for entry under the IHR; polio vaccination has been documented on an
ICVP-style certificate in past WHO temporary recommendations. The data model
accepts any disease so that the same form can be reused for future PHEIC
recommendations.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Validation rules

The form has no score. `validateCertificate(data)` checks one certificate with
one vaccination entry and returns the rules that fire, in code order:

| Code | Severity | Rule |
| --- | --- | --- |
| `VAL001` | error | date of vaccination must not be in the future |
| `VAL002` | error | validity start must be on or after the vaccination date |
| `VAL003` | error | yellow fever validity start must be vaccination date + 10 days |
| `VAL004` | warning | yellow fever entry not marked as lifetime; it is still valid for life |
| `VAL005` | error | manufacturer and batch number must both be present |
| `VAL006` | error | the supervising clinician's handwritten signature and professional status must both be present; a stamp does not replace the signature |
| `VAL007` | error | official centre stamp must be marked as applied |
| `VAL008` | warning | yellow fever: younger than 9 completed months at vaccination |
| `VAL009` | warning | yellow fever: aged 60 years or over at vaccination |
| `VAL010` | warning | vaccinee declared pregnancy or breastfeeding |
| `VAL011` | warning | vaccinee declared immunosuppression |
| `VAL012` | not automated | certificate must be completed in English or French; the form has no language question and prints in English |
| `VAL013` | error | any disease other than yellow fever needs a validity end date and cannot be lifetime |
| `VAL014` | error | a required part of the certificate is blank; the message names it |
| `VAL015` | error | validity end must not be before validity start |
| `VAL016` | error | a medical waiver needs a written reason |
| `VAL017` | warning | yellow fever: pregnancy, breastfeeding (unless sex is male) or immunosuppression not yet asked about |

**Status.** `validityStatus` is:

- `valid` when no error fires (`overallValid` is then true; warnings are allowed);
- `incomplete` when the only errors are missing parts (`VAL005`, `VAL006`,
  `VAL007`, `VAL013`, `VAL014`);
- `invalid` when any other error fires.

A blank certificate is therefore "Incomplete", never "Valid". The missing
signature is never replaced by the professional status, a typed name elsewhere
on the form, or the centre's stamp.

**Period of validity.** `validFrom` is the start date as entered. `validUntil` is
`lifetime` for yellow fever whatever end date is written on it, the entered end
date for any other disease, and blank ("not recorded") when that is missing.

**Inputs.** Both front-ends hold the same flat object, one key per question
(`emptyCertificate()` in `types`). The SQL schema allows several entries per
certificate; the forms record one.

**Sources.** IHR (2005) Annex 6: the clinician's signature is required, the
centre's stamp is not an accepted substitute for it, and failure to complete any
part may render the certificate invalid. IHR (2005) Annex 7, amended by WHA67.13
with effect from 11 July 2016: yellow fever certificates are valid from 10 days
after vaccination, for the life of the person vaccinated, including certificates
already issued. Yellow fever is the only disease Annex 7 names. WHO position
paper on yellow fever vaccines (2013): contraindicated under 6 months; 6 to 8
months, age 60 or over, pregnancy and breastfeeding need a risk assessment.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (9 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

**Outputs.** `overallValid`, `validityStatus`, `validFrom`, `validUntil`, `missingItems[]` and `firedRules[]`. Rendered as HTML in the browser, exported as PDF via the SvelteKit endpoint, and convertible to FHIR R5 Bundle, XML, JSON, CSV, or TSV.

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

- `bin/test-form international-certificate-of-vaccination-or-prophylaxis` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check international-certificate-of-vaccination-or-prophylaxis` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `international-certificate-of-vaccination-or-prophylaxis.front-end-with-html.v1` (HTML)
  - `international-certificate-of-vaccination-or-prophylaxis.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form international-certificate-of-vaccination-or-prophylaxis
```
