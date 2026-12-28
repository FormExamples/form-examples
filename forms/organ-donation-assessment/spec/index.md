# Organ Donation Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `organ-donation-assessment`

## 1. Purpose

This example applies its own rules to medical history, organ function, compatibility and consent to classify potential living and deceased donors.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: this form's own rule-based donor suitability grade. It is not the
  published Donor Risk Index (Feng et al. 2006), which this form does not calculate
- **Eligibility categories**:
  - Suitable: ideal donor, meets all criteria
  - Conditionally suitable: expanded criteria donor, acceptable with additional evaluation
  - Unsuitable: absolute contraindications present
- **Risk levels**:
  - Low: ideal donor profile, no risk factors
  - Moderate: expanded criteria, manageable risk factors
  - High: marginal organ function, significant comorbidities
  - Critical: contraindicated, absolute exclusion criteria present

The nullable SQL field `donor_risk_index` can store an externally supplied
value. The example engines leave it unset. Omit it from the generated FHIR
ClinicalImpression and example bundle. Describe the rule-based grade in
the wizard, dashboard and generated API documentation.

### Unanswered questions

Under the [incomplete assessment rules](../../../spec/incomplete-assessment/index.md),
"Suitable" and "Low" require donor type, date of birth, the nine medical-history
questions, severe organ failure,
eGFR, and the HIV, HBsAg, anti-HBc, hepatitis C, HTLV, syphilis, tuberculosis and
recent-infection results. A living donor also needs BMI, ABO, crossmatch and antibody
results, ASA grade, Mallampati score, anaesthetic history, and the capacity, coercion,
willingness, ambivalence, understanding, consent and Human Tissue Act answers.
A missing, blank or `pending` required answer counts as unanswered.

For a deceased donor, an assessment
without a recipient match can be graded on the donor alone. Once recipient
matching has begun, require all three compatibility answers (ABO compatibility,
crossmatch and donor-specific antibodies). Treat a recipient name or blood
group, HLA match level, PRA including zero, or any of those three answers as
evidence that matching has begun. A donor blood group alone does not establish
a match. This is a conservative completeness rule for this example, subject to
[clinical review](../../../docs/clinical-review.md). The example checks ALT,
HbA1c, ejection fraction, echocardiogram and PaO2/FiO2 when recorded. It
does not infer which measurements apply from the free-text organ list.

- While an answer is missing, "Suitable" and "Low" are withheld: `suggestedEligibility`
  and `riskLevel` are `''`, shown as "Incomplete".
- A worse result shows at once, with `provisional: true`, as "At best Conditionally
  Suitable" and "At least High Risk". "Unsuitable" and "Critical" cannot get worse, so
  they are not provisional.
- An assessor's own recorded decision is still shown as the eligibility.
  A differing engine suggestion retains its provisional qualifier in the
  HTML, Svelte and PDF reports.
- `FLAG-INCOMPLETE-001` (medium) names the unanswered questions.

Check each required field independently in complete living and deceased
donor examples. Keep all referral and risk findings when another answer
is missing. Treat invalid or future dates of birth as unanswered.
Use UTC calendar dates for age comparisons on both stacks.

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

- `bin/test-form organ-donation-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check organ-donation-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `organ-donation-assessment.front-end-with-html.v1` (HTML)
  - `organ-donation-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form organ-donation-assessment
```
