# Allergy Assessment — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `allergy-assessment`

## 1. Purpose

Comprehensive allergy evaluation covering drug, food, and environmental allergies with anaphylaxis risk assessment.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Instrument**: Allergy severity, this form's own three levels. It is not a published scale.
- **Engine**: `calculateAllergySeverity` gives the severity and the rules behind it, `calculateAllergyBurden` the burden score, and `detectAdditionalFlags` the flags. Both front-ends have the same engine and the same state shape.

| Level | Meaning | Ring and Messmer grade of the reaction |
| --- | --- | --- |
| `mild` | Localized reactions only, or no allergy recorded | I |
| `moderate` | Systemic but not life-threatening reactions, or a raised risk | II |
| `severe` | A severe reaction, any anaphylaxis, severe asthma, or a mast cell disorder | III and IV |

The severity is the highest level among the rules that fire. The database, both engines and both front-ends use these three levels. (Earlier text named four, low to critical; `severe` covers high and critical, and high-priority flags mark the critical cases.)

### Rules

- **Severe**: `AN-001` to `AN-005` anaphylaxis (history, two or more episodes, or to a drug, food or sting); `DA-001`, `FA-001`, `EA-003` a severe drug, food or sting reaction; `CM-002` severe asthma; `CM-003` mast cell disorder; `MG-001` anaphylaxis and no auto-injector prescribed.
- **Moderate**: `DA-002`, `FA-002` three or more drug or food allergies; `DA-003` cross-reactivity concerns; `DA-004`, `FA-003`, `EA-006` a moderate drug, food or sting reaction; `FA-004` IgE-mediated food allergy; `EA-001` latex; `EA-002` four or more environmental allergies; `CM-001` asthma; `CM-004` eosinophilic oesophagitis; `HB-001` six or more allergens.
- **Mild**: `DA-005` a mild drug reaction; `EA-004` pollen; `EA-005` dust mite.

### Unanswered questions

This follows [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md). The questions that can raise the severity are: drug allergies and food allergies (with a severity for each one listed, and the IgE type of a food allergy), the six environmental allergies (with the severity of a sting reaction), history of anaphylaxis (with whether an auto-injector is prescribed), asthma and its severity, eosinophilic oesophagitis, and mast cell disorder. While one of them is blank:

- `mild` is withheld (`''`, shown as "Incomplete");
- `moderate` is provisional ("At least moderate");
- `severe` is final;
- the burden score is a minimum ("At least 5"), and `FLAG-INCOMPLETE-001` names the missing answers.

### Allergy burden score

Each drug and food allergy, and an insect sting allergy, counts 1 (mild or not stated), 2 (moderate), 3 (severe) or 4 (anaphylaxis). Pollen, dust mite, mould and animal dander count 1 each, latex 2. The weights are this form's own, and no band is drawn from the total.

### Flags

| Flag | When | Priority |
| --- | --- | --- |
| `FLAG-ANAPH-001` | History of anaphylaxis | high |
| `FLAG-ANAPH-002` | Anaphylaxis and no auto-injector prescribed | high |
| `FLAG-MEDS-001` | Anaphylaxis, and a listed medicine is a beta-blocker or ACE inhibitor (name ends in -lol or -pril) | high |
| `FLAG-DRUG-<n>` | Allergy to a commonly used drug | high |
| `FLAG-DRUG-ANAPH-<n>`, `FLAG-FOOD-ANAPH-<n>` | Anaphylaxis to that drug or food | high |
| `FLAG-DRUG-MULTI-001` | Three or more drug allergies | medium |
| `FLAG-FOOD-001` | Three or more food allergies | medium |
| `FLAG-FOOD-ASTHMA-001` | Food allergy and asthma | high |
| `FLAG-LATEX-001`, `FLAG-MAST-001` | Latex allergy; mast cell disorder | high |
| `FLAG-INSECT-001` | Anaphylaxis to an insect sting | high |
| `FLAG-INSECT-002` | Severe reaction to an insect sting | high |
| `FLAG-PLAN-001`, `-002`, `-003` | No action plan after anaphylaxis; emergency plan not in place; plan needs updating | medium |
| `FLAG-ASTHMA-001`, `FLAG-MENTAL-001`, `FLAG-QOL-001` | Asthma; effect on mental health; quality of life 3 or less of 10 | medium |
| `FLAG-INCOMPLETE-001` | A question that can raise the severity is blank | medium |

Sources: Ring J, Messmer K. *Lancet* 1977;1:466-9, for the grades; [`doc/grading-rules.md`](../doc/grading-rules.md) for the rest.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (20 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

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

- `bin/test-form allergy-assessment` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check allergy-assessment` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `allergy-assessment.front-end-with-html.v1` (HTML)
  - `allergy-assessment.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form allergy-assessment
```
