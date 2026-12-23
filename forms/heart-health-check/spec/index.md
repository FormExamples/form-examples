# Heart Health Check — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `heart-health-check`

## 1. Purpose

NHS Heart Health Check: a structured record of cardiovascular risk factors and the QRISK3 inputs, with clinical findings and safety flags. It does not calculate a 10-year risk or a heart age; the QRISK3 calculator is at <https://qrisk.org>.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: none calculated. The NHS Health Check uses QRISK3, which is licensed software of ClinRisk Ltd. The form holds no QRISK3 coefficients and no substitute formula.
- **Withheld**: the 10-year risk percentage, the risk category, and the heart age. The form gives no statin advice.
- **Input status**: inputs complete, incomplete, or QRISK3 not valid (age outside 25–84)
- **Findings and flags**: based on the recorded answers alone

Until the maintainer decides on the QRISK3 licence, the engine does this:

1. **Withheld.** `tenYearRiskPercent` and `heartAge` are always `null`, and
   `riskCategory` is always `''`. The UIs show "Not calculated by this form".
2. **Completeness.** `missingItems` names each unanswered QRISK3 input that the form
   records. Townsend score and systolic BP SD are optional. Erectile dysfunction is
   needed only for men. The ratio and BMI may come from their components.
3. **Input status.** `not-eligible` when age is outside 25–84; otherwise
   `incomplete` when an item is missing; otherwise `complete`.
4. **Findings.** `firedRules` holds `HHC-002` to `HHC-020`, without `HHC-001`,
   `HHC-006`, and `HHC-015`, which needed a risk percentage or heart age. The
   findings do not add up to a risk score. "Normal blood pressure without treatment"
   needs the treatment question answered "no".
5. **Flags.** `FLAG-AGE-001` (high) says that QRISK3 is not valid at the patient's
   age. `FLAG-INCOMPLETE-001` (medium) names the missing inputs. No flag gives statin
   advice.

The form does not ask about established cardiovascular disease or systemic lupus
erythematosus. The report says that the QRISK3 calculator asks about both.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (22 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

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

- `bin/test-form heart-health-check` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check heart-health-check` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `heart-health-check.front-end-with-html.v1` (HTML)
  - `heart-health-check.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form heart-health-check
```
