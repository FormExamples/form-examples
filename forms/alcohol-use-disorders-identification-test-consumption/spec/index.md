# Alcohol Use Disorders Identification Test — Consumption (AUDIT-C) — specification

This file is the **living domain spec** for this form. It captures the contract
each implementation (SQL schema, generated representations, front-ends, and Rust
back-end) must satisfy. Treat it as the source of truth for behaviour — update
the spec before changing code.

Slug: `alcohol-use-disorders-identification-test-consumption`

## 1. Purpose

A brief three-item alcohol screen for adults. It records the three consumption
items of the AUDIT (frequency of drinking, typical quantity in UK units,
frequency of heavy episodic drinking), scores each 0–4, and produces a total
AUDIT-C score of 0–12 with a risk band. A total of **≥ 5** is a positive screen
that prompts a full 10-item AUDIT and a brief intervention. It is not a
diagnostic test for alcohol dependence.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, two consolidated front-ends
(`front-end-with-html`, `front-end-with-svelte`), the Rust Axum JSON-API crate,
and the generated representations (XML, FHIR R5, protobuf, OpenAPI). Out of
scope: hosted deployment, authentication, multi-tenancy, the full 10-item AUDIT,
and withdrawal scoring (CIWA-Ar).

## 3. Data model

A single logical assessment record. Fields default to `''` (text/enum) or `null`
(numeric/date/time) when unanswered.

**Context and identification.**

| Field | Type | Notes |
| --- | --- | --- |
| `clinicianName` | text | assessing clinician |
| `clinicianRole` | enum | gp / nurse / healthcare-assistant / other |
| `assessedAt` | timestamp | date and time of assessment |
| `careSetting` | enum | primary-care / emergency-department / health-check / inpatient / other |
| `administrationMode` | enum | self-completed / interview |
| `patientIdentifier` | text | local identifier |
| `ageBand` | enum | adult age band |
| `sex` | enum | patient sex (selects the Q3 heavy-episode threshold: ≥ 6 units female, ≥ 8 units male) |

**Item inputs.** Each is an integer 0–4 (the chosen response's point value), or
`null` when unanswered.

| Field | Type | Item |
| --- | --- | --- |
| `frequencyOfDrinking` | numeric (0–4) | Q1 — how often you drink |
| `typicalQuantity` | numeric (0–4) | Q2 — units on a typical drinking day |
| `heavyEpisodeFrequency` | numeric (0–4) | Q3 — frequency of ≥ 6/≥ 8 units in one session |

**Derived (never stored as input).** `frequencyOfDrinkingPoint`,
`typicalQuantityPoint`, `heavyEpisodeFrequencyPoint`, `auditcScore`, `minimumScore`, `riskBand`,
`provisional`, `positiveScreen`, `firedItems[]`, `flaggedIssues[]`.

## 4. Grading algorithm

Pure function, no I/O. Each answered item contributes its own 0–4 point value.
An incomplete screen follows
[`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md):

```
point(item)  = the 0–4 answer, or null when unanswered
               (Q2 and Q3 score 0 when Q1 = 0 and they are blank)

minimumScore = sum of the answered points                    // 0..12
maximumScore = minimumScore + 4 × number of unanswered items
auditcScore  = minimumScore when every item is answered, else null

band(score) =
    score >= 11 ? 'possible-dependence'
  : score >=  8 ? 'higher'
  : score >=  5 ? 'increasing'
  :               'lower'

riskBand       = '' if an item is unanswered and band(minimumScore) = 'lower'
                 else band(minimumScore)
provisional    = riskBand != '' and band(maximumScore) != riskBand
positiveScreen = minimumScore >= 5 → true; else null if an item is unanswered,
                 else false
```

- The bands and the positive-screen threshold (`>= 5` for both sexes) are those of
  the UK government AUDIT-C sheet. The optional sex-specific cut (≥ 4 for women) is
  recorded in §5 as an additional flag, not applied to the default band.
- An unanswered item is never scored as 0. A withheld band is shown as
  "Incomplete"; a provisional band is shown as "At least: …".
- **Published exception.** The AUDIT skips Q2 and Q3 when Q1 is "Never" (WHO
  interview version), so blank answers there score 0 and the screen is complete.

## 5. Flagged issues (red flags)

Emitted independently of the total, each with a priority:

The score flags use `minimumScore`, so an unanswered item never hides a positive
screen; their text then says "at least".

- **Positive screen** (high) — `minimumScore >= 5`: increasing- or higher-risk
  drinking; complete the full 10-item AUDIT and deliver a brief intervention.
- **Possible dependence** (high) — `minimumScore >= 11`: complete the full AUDIT;
  consider referral to specialist alcohol services.
- **Heavy episodic drinking** (medium) — `heavyEpisodeFrequency >= 3` (weekly or
  more): binge pattern; advise on single-session harm.
- **Sex-specific low-cut positive** (low) — `sex == 'female'` and
  `minimumScore == 4`: below the default cut but at or above the female-specific
  cut; consider brief advice.
- **Incomplete assessment** (low) — any item unanswered (and not skipped):
  names the items; answer them before reassuring the patient.

## 6. Inputs and outputs

**Input.** A typed assessment object whose shape mirrors the SQL schema in
`sql/`. Unanswered text/enum fields default to `''`; unanswered numeric, date,
and time fields default to `null`.

**Output.** A grading object emitted by the engine:

```ts
{
  frequencyOfDrinkingPoint: 0 | 1 | 2 | 3 | 4 | null;   // null = unanswered
  typicalQuantityPoint: 0 | 1 | 2 | 3 | 4 | null;
  heavyEpisodeFrequencyPoint: 0 | 1 | 2 | 3 | 4 | null;
  auditcScore: number | null; // 0..12; null while incomplete
  minimumScore: number;       // lowest total still possible
  riskBand: 'lower' | 'increasing' | 'higher' | 'possible-dependence' | '';
  provisional: boolean;
  positiveScreen: boolean | null;
  firedItems: FiredItem[];
  flaggedIssues: FlaggedIssue[];
}
```

Rendered as HTML in the browser and convertible to FHIR R5 Bundle, XML, JSON,
CSV, or TSV.

## 7. Artefacts

| Subdirectory | Role |
| --- | --- |
| `sql` | source of truth |
| `xml` | generated |
| `fhir` | generated |
| `protobuf` | generated |
| `openapi` | generated |
| `front-end-with-html` | HTML + Lily (wizard + dashboard) |
| `front-end-with-svelte` | SvelteKit (wizard + dashboard) |
| `back-end-with-axum` | Rust + Axum JSON API |
| `back-end-with-axum-setup` | generated scaffold script |

Generated artefacts are never hand-edited; re-run the generators in
[`/AGENTS.md`](../../../AGENTS.md) §Tools after schema changes.

## 8. Acceptance criteria

- `bin/test-form alcohol-use-disorders-identification-test-consumption` exits
  cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested, covering
  the positive-screen boundary (total 4/5), every band boundary (5, 8, 11), and
  the minimum and maximum totals (0 and 12).
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md)) and
  pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).

## 9. Compliance

Inherits the monorepo compliance baseline: MDCG 2019-11 Rev.1 (EU MDR/IVDR),
UK Medical Devices Regulations 2002, ISO/IEC/IEEE 26514:2022, UK MHRA Software
and AI as a Medical Device. Form-specific classification is recorded in
[`index.md`](../index.md) and [`AGENTS.md`](../AGENTS.md) where it differs from
the baseline.

## 10. References

- [`index.md`](../index.md) — form description and scoring details
- UK government, [*Alcohol use screening tests*](https://www.gov.uk/government/publications/alcohol-use-screening-tests):
  AUDIT-C sheet (item options, bands, positive screen at 5 or more)
- WHO AUDIT, interview version, [reproduced by bpac NZ](https://bpac.org.nz/magazine/2010/june/docs/addiction_all_screening_tools_web.pdf)
  (skip after "Never")
- [`AGENTS.md`](../AGENTS.md) — agent instructions
- [`plan.md`](../plan.md) — implementation roadmap
- [`tasks.md`](../tasks.md) — task tracking
- [`/spec.md`](../../../spec.md) — system-level specification
- [`/AGENTS.md`](../../../AGENTS.md) — cross-cutting agent instructions

## 11. Verify

```sh
bin/test-form alcohol-use-disorders-identification-test-consumption
```
