# Medical Information Form for Air Travel (MEDIF) — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `medical-information-form-for-air-travel`

## 1. Purpose

A **Medical Information Form (MEDIF)** is the standardized airline document used
to determine whether a passenger with specific health needs is fit to fly and
whether in-flight medical support (supplemental oxygen, stretcher, incubator,
medical escort, battery-powered medical device) must be arranged in advance. It
is completed in two parts: Part 1 by the passenger (or booking agent) and Part 2
by the attending physician, then forwarded to the airline's medical desk for
clearance.

This form digitizes that workflow as a single-page, step-by-step wizard. It
captures passenger and trip details, the attending physician's clinical
evaluation, the requested in-flight medical accommodations, and computes a
**fitness-to-fly band** (`fit`, `fit-with-conditions`, `requires-review`,
`unfit-to-fly`) together with a set of safety flags and an airline-medical-desk
submission summary.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

See [`index.md`](../index.md) for the bands. [`doc/fitness-band-rules.md`](../doc/fitness-band-rules.md)
is the authority for every rule, threshold, priority and suggested action. Both engines
implement it in `fitness-rules` and grade the same flat assessment object, whose names are
the SQL columns in camelCase.

- **Band**: the worst band of any rule that fires. A physician's "unfit" is always
  `unfit-to-fly`; "unable to determine" is at least `requires-review`.
- **Intervals** end on the outbound flight date, not today.
- **Validity**: `validUntil` is ten days after the physician signs, the shortest carrier
  period in [`doc/airline-windows.md`](../doc/airline-windows.md), and is blank until then.
- **Incomplete** ([`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/)):
  `fit` is withheld (band `''`, shown as "Incomplete") while any question in
  `SCORED_ITEMS` (`completeness`) is unanswered. A raised band is shown at once, as "At
  least …" while answers are missing (`provisional`); `unfit-to-fly` is final.
  `F-INCOMPLETE` (medium) names what is missing. A blank event date means no event only
  when "recent acute event" is answered "no".

**Sources.** UK Civil Aviation Authority, _Guidance for health professionals_:
[cardiovascular disease](https://www.caa.co.uk/passengers-and-public/passenger-guidance/health-guidance/guidance-for-health-professionals/cardiovascular-disease/)
(uncomplicated infarction contraindicated within 7 days, travel possible after 7 to 10;
complicated, 4 to 6 weeks; unstable angina contraindicated),
[respiratory disease](https://www.caa.co.uk/passengers-and-public/passenger-guidance/health-guidance/guidance-for-health-professionals/respiratory-disease/)
(a pneumothorax is an absolute contraindication; about two weeks after full expansion),
[pregnancy](https://www.caa.co.uk/passengers-and-public/passenger-guidance/health-guidance/guidance-for-health-professionals/pregnancy/)
(36 weeks single, 32 weeks multiple),
[haematological disorders](https://www.caa.co.uk/passengers-and-public/passenger-guidance/health-guidance/guidance-for-health-professionals/haematological-disorders/)
(under 7.5 g/dl needs special assessment) and
[surgical conditions](https://www.caa.co.uk/passengers-and-public/passenger-guidance/health-guidance/guidance-for-health-professionals/surgical-conditions/)
(10 days after abdominal surgery, 7 after neurosurgery).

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

- `bin/test-form medical-information-form-for-air-travel` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check medical-information-form-for-air-travel` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `medical-information-form-for-air-travel.front-end-with-html.v1` (HTML)
  - `medical-information-form-for-air-travel.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form medical-information-form-for-air-travel
```
