# QRISK3 Cardiovascular Disease Risk Score — Agent Instructions

Record of the QRISK3 inputs for UK primary care. Collects demographic, lifestyle,
comorbidity, and measurement inputs via a single continuous single-page wizard,
checks that QRISK3 is valid for the patient, lists what is missing, and raises
safety flags. **It does not calculate QRISK3**: no percentage, risk band, heart age,
or statin advice. It points to <https://qrisk.org>. Do not add QRISK3 coefficients
(licensed by ClinRisk Ltd) or a substitute formula.

See [`index.md`](./index.md) for the full design and the assessment-step table,
and [`spec/index.md`](./spec/index.md) for the living domain spec.

## Directory map

- `./index.md` — project overview
- `./AGENTS.md` — this file (referenced by `CLAUDE.md`)
- `./spec/` — living domain spec (`index.md` + `README.md` symlink)
- `./plan.md` — development roadmap and status
- `./tasks.md` — task tracking
- `./doc/` — clinical reference documentation (QRISK3 BMJ 2017, NICE NG238)
- `./sql/` — Liquibase-formatted PostgreSQL schema (source of truth)
- `./xml/` — generated XML + DTD per SQL table
- `./fhir/` — generated FHIR HL7 R5 JSON per SQL entity
- `./protobuf/` — generated Protocol Buffers `.proto` schemas
- `./openapi/` — generated OpenAPI 3.1 specifications
- `./front-end-with-html/` — consolidated HTML wizard + dashboard (Lily)
- `./front-end-with-svelte/` — consolidated SvelteKit wizard + dashboard (Lily)
- `./back-end-with-axum/` — Rust axum + axa + sqlx JSON API

## Scoring engine

- **Input shape:** `Qrisk3Assessment` TypeScript type — the model inputs
  (demographics, lifestyle, cardiometabolic, history, medication) plus context,
  identification, and eligibility fields.
- **Output shape:** see spec §6. `tenYearRiskPercent`, `heartAge`, and
  `linearPredictor` are always `null`; `riskBand` is always `''`.
- **Engine files:** `types.ts`, `utils.ts`, `qrisk3-inputs.ts` (the list of inputs),
  `qrisk3-eligibility.ts` (eligibility and missing items), `qrisk3-grader.ts`,
  `flagged-issues.ts`.
- **Tests:** `qrisk3-grader.test.ts` — the withheld result, no statin advice,
  completeness, and the eligibility guards (age 24/25/84/85, established CVD, FH).

## Flagged issues

Based on the recorded inputs alone (see spec §5): not eligible (established CVD,
familial hypercholesterolaemia, or age outside 25–84, high), missing cholesterol
ratio (`cholesterolHdlRatio == null`, medium), incomplete assessment (medium),
severe hypertension (`systolicBloodPressure >= 180`, medium).

## Conventions

- Empty string `''` for unanswered text / enum fields.
- `null` for unanswered numeric, date, and time fields.
- camelCase property names in TypeScript and front-end Rust serde.
- snake_case in SQL and Rust internals.
- Step components named `StepNName.svelte` (1-indexed).
- UI components in `src/lib/components/ui/`.
- `serde(rename_all = "camelCase")` on Rust structs shared with the front-end.
- UUIDv4 primary keys via `gen_random_uuid()`.
- `created_at`, `updated_at`, `deleted_at` timestamps on every table.
- Import and export via JSON, XML, CSV, and TSV.
- Generated artefacts (XML, FHIR, protobuf, OpenAPI, Axum setup) are never
  hand-edited.

## Clinical grounding

- Hippisley-Cox J., Coupland C., Brindle P. Development and validation of QRISK3.
  *BMJ* 2017; 357:j2099.
- NICE NG238. *Cardiovascular disease: risk assessment and reduction, including
  lipid modification* (2023).
- NICE CG181. *Cardiovascular disease: risk assessment and reduction* (2014).
- ClinRisk Ltd. *QRISK3-2017* open-source reference implementation.

## Compliance

- MDCG 2019-11 Rev.1 (EU MDR/IVDR Software Classification).
- UK Medical Devices Regulations 2002.
- ISO/IEC/IEEE 26514:2022.
- UK MHRA *Software and AI as a Medical Device.*

## Verify

```sh
bin/test-form qrisk3-cardiovascular-disease-risk-score
```
