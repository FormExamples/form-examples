# WHO Surgical Safety Checklist — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `who-surgical-safety-checklist`

## 1. Purpose

A digital implementation of the **World Health Organization Surgical Safety
Checklist** (WHO/IER/PSP/2008.05, *Safe Surgery Saves Lives*). The checklist is
a tool for the operating-room team to confirm that a small set of safety steps
have been performed before induction of anaesthesia, before skin incision, and
before the patient leaves the operating room.

This form is completed by the operating team — typically the circulating
nurse, anaesthetist, and surgeon — for every surgical case. The output is a
signed timestamped record of the three phases, the operating-team roster, and
any escalations noted during the case.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

This checklist has no score. It has a status and a list of safety flags.

### Status

- **Abandoned** when a reason for abandoning the case is recorded.
- Otherwise the phases count in order. A phase is complete when its confirmations are
  answered, its coordinator is named, and its sign-off time is recorded. All three
  complete is **completed**, the first two **time-out-complete**, and only the first
  **sign-in-complete**. Anything else is **not-started**.
- A phase signed off before an earlier one does not move the status on, so that a missed
  phase is not hidden. The report still marks each complete phase.
- `sign-out-complete` is allowed in `sql/` but is not worked out: after Sign Out, the
  three phases are complete and the status is **completed**.
- The free-text and numeric prompts (Time Out items 4-7 and 9, Sign Out items 4 and 5)
  may be blank.

### Safety flags

[`index.md`](../index.md) "Safety flags" gives each flag's ID, priority, and trigger. Both
front ends give the same IDs, priorities, categories, and text, with high before medium.

- **Started.** The confirmations can only be answered "yes" (or "not applicable"), so a
  blank is the only sign that one was missed. A phase counts as started when one of its
  items is answered, its sign-off time is recorded, or a later phase has started. An
  untouched checklist therefore has no flags, and a phase that was skipped has all of its
  own.
- **Site not marked** applies to the left and the right only. A bilateral or midline
  procedure does not need the flag.
- **Known allergy** is high: it must be acted on before the antibiotic and the
  anaesthetic are given. Without detail, the message says so.
- Text that is only spaces counts as blank.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (7 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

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

- `bin/test-form who-surgical-safety-checklist` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check who-surgical-safety-checklist` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `who-surgical-safety-checklist.front-end-with-html.v1` (HTML)
  - `who-surgical-safety-checklist.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form who-surgical-safety-checklist
```

## Verification of lifecycle status

Measure phase completion separately from the blank draft and labels.
Parity compares HTML `deriveStatus` with Svelte `computeStatus`. An
abandonment reason overrides phase completion, and a draft can contain
answers before a phase is complete.
