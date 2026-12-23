# Contraception Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `contraception-assessment`

## 1. Purpose

Contraceptive method eligibility screening using UKMEC (UK Medical Eligibility Criteria) categories. The form lists 11 methods; UKMEC classifies 8 of them.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: UKMEC 2016, amended September 2019 (FSRH). UKMEC 2025 has since
  replaced it: check the current edition before clinical use
- **Range**: Categories 1-4 for each method
- **Categories**:
  - UKMEC 1: No restriction for use of the contraceptive method
  - UKMEC 2: Advantages of using the method generally outweigh the theoretical or proven risks
  - UKMEC 3: Theoretical or proven risks usually outweigh the advantages of using the method
  - UKMEC 4: Unacceptable health risk if the contraceptive method is used
- **Combined hormonal contraception**: UKMEC has one column for the pill, the patch and
  the vaginal ring, so they always have the same category
- **Not covered**: UKMEC 2016 does not classify the form's barrier methods, natural
  methods or sterilisation. They show "Not covered by UKMEC" and no category

A method's category is the highest that any answer gives it. The full table is in
[`doc/eligibility-criteria.md`](../doc/eligibility-criteria.md); both engines must hold the
same rows (`ukmec-rules`).

Rules that follow from this form's questions:

- **Broad questions.** Some questions cover several UKMEC rows, for example "liver disease"
  or "breast cancer" without a date. The engine uses the most restrictive row that the answer
  could mean, and the fired rule names the lower category that may apply.
- **Measured values count.** A blood pressure of 140/90 or over is used even when the
  hypertension question is blank or "no". Of two smoking answers that disagree, the heavier
  one is used.
- **Starting or continuing.** Categories are those for starting a method. Where UKMEC gives a
  higher one for continuing, it applies to the patient's current method.

**Unanswered questions** follow [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md):

- A method whose category could still rise is not final. UKMEC 1 is withheld and shows as
  "Incomplete"; UKMEC 2 or 3 shows as "At least UKMEC n"; UKMEC 4 is final.
- The overall highest category follows the same rule.
- `FLAG-INCOMPLETE-001` lists the unanswered questions. Safety flags do not wait for them.

Source: FSRH, *UK Medical Eligibility Criteria for Contraceptive Use, UKMEC 2016 (amended
September 2019)*, summary table:
<https://www.cosrh.org/Common/Uploaded%20files/documents/fsrh-ukmec-summary-september-2019.pdf>.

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

- `bin/test-form contraception-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check contraception-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `contraception-assessment.front-end-with-html.v1` (HTML)
  - `contraception-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form contraception-assessment
```
