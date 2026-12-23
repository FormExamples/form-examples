# Medical Operation Note — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `medical-operation-note`

## 1. Purpose

A surgical operation note ("op note") is the legal contemporaneous record
written by the operating team immediately after a procedure. It documents
who did what, what was found, what was used, what was left behind, what
went wrong, and what the post-operative plan is. It supports continuity
of care, anaesthetic recovery, ward handover, theatre auditing, and
medico-legal defence.

This form is a UK NHS– and Royal College of Surgeons–aligned structured
op note implemented as a single-page step-by-step wizard. It collects
**operative findings recorded by the operating team** (lead surgeon,
assistant, anaesthetist, scrub nurse), computes a **composite operative
risk grade** (Routine / Complicated / High-risk / Critical) and a set of
safety flags (incorrect count, retained item, conversion to open,
unplanned ICU admission, intra-operative complication, EBL exceeding
1.5 L, transfusion required, anaesthetic incident, never-event suspicion),
and emits a signed PDF report and FHIR R5 `Procedure` bundle suitable
for the electronic health record.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Primary instrument:** composite operative risk grade
  (Routine / Complicated / High-risk / Critical), driven by the
  worst-band finding across estimated blood loss, complications,
  conversion to open, swab/needle/instrument count discrepancies,
  retained items, unplanned post-op disposition, and anaesthetic
  events. Algorithm is **max-grade** — the worst finding sets the
  composite grade; Routine needs no rule to fire and every scored
  question answered (see Incomplete notes).
- **Secondary instruments:**
  - **WHO Surgical Safety Checklist** sign-out items (count
    confirmed, specimen labelled, equipment problems addressed,
    key concerns for recovery communicated).
  - **Clavien–Dindo** classification for any intra-operative
    complication (I, II, IIIa, IIIb, IVa, IVb, V).
  - **ASA Physical Status** carried over from the pre-operative
    assessment (I–VI), used as a context modifier for composite risk.

| Band | Drivers |
| --- | --- |
| Routine | EBL ≤ 500 mL, no complications, counts correct, no conversion, planned disposition, Clavien–Dindo 0, ASA I–II |
| Complicated | EBL 501–1500 mL, Clavien–Dindo I–II or a complication with no grade, minor anaesthetic event, planned step-up to enhanced care, ASA III |
| High-risk | EBL 1501–3000 mL, Clavien–Dindo IIIa–IIIb, transfusion required, conversion to open, unplanned step-up (HDU or ICU), major anaesthetic event, count discrepancy explained, ASA IV |
| Critical | EBL > 3000 mL, Clavien–Dindo IVa–V, count discrepancy unresolved, retained foreign body suspected, never-event suspicion, intra-operative arrest, malignant hyperthermia, ASA V–VI |

### Rules

- **Counts.** A count marked not agreed, or first and final numbers that
  differ, is a discrepancy whatever the "agreed" answer says: `critical`. It
  is `high-risk` only when the count is marked agreed and the resolution is
  written down. `countsAgreed` is `yes` when all three counts are agreed,
  `no` when any is not, and `''` while one is unanswered. A missing swab is
  never "agreed".
- **Never events.** A type from the list chosen while the yes/no question is
  blank still counts. A suspected retained item is always `critical`.
- **Anaesthetic events.** Cardiac arrest and malignant hyperthermia are
  `critical`; failed intubation, awareness, anaphylaxis, suxamethonium apnoea
  and aspiration are `high-risk`; dental injury, sustained hypotension and any
  other event are `complicated`.
- **Transfusion.** Any blood product is `high-risk`. Four or more red cell
  units, or the massive haemorrhage protocol, also raise F-MASSIVE-TRANSFUSION.
- **Destination.** Going anywhere more intensive than planned is `high-risk`,
  as is HDU or ICU with no plan recorded.
- **ASA III** is `complicated`: the table puts only ASA I–II in Routine.
- **Surgeon override.** `compositeRisk` is the override when there is one;
  `computedCompositeRisk` keeps the calculated band beside it.

Clavien–Dindo grades are those of Dindo D, Demartines N, Clavien PA, *Ann Surg*
2004;240(2):205–213. The mapping from each driver to a band is this form's own.

### Incomplete notes

The band follows [`spec/incomplete-assessment`](../../../spec/incomplete-assessment/index.md).
The scored questions are the three "agreed" answers, blood loss, red cell units,
massive haemorrhage protocol, complication (and its grade when there was one),
never event, retained item, conversion, arrest, anaesthetic event, planned and
actual destination, and ASA. While any is unanswered, Routine is withheld
(`''`, shown as "Incomplete"); a worse band is shown at once as "At least …";
Critical is final. `missingItems` lists the questions and F-INCOMPLETE
(medium) names them. Safety flags never wait.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (16 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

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

- `bin/test-form medical-operation-note` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check medical-operation-note` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `medical-operation-note.front-end-with-html.v1` (HTML)
  - `medical-operation-note.front-end-with-svelte.<id>.v2` (SvelteKit)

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
bin/test-form medical-operation-note
```
