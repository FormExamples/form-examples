# Bhutani Bilirubin Nomogram — specification

This file is the **living domain spec** for this form. It captures the contract
each implementation (SQL schema, generated representations, front-ends, and Rust
back-end) must satisfy. Treat it as the source of truth for behaviour — update
the spec before changing code.

Slug: `bhutani-bilirubin-nomogram`

## 1. Purpose

A predictive risk-stratification tool for neonatal hyperbilirubinaemia. It maps a
newborn's total serum bilirubin (TSB) at a known age in hours onto the
hour-specific Bhutani nomogram to assign a **percentile risk zone** (low,
low-intermediate, high-intermediate, high), and compares the same point against
the age- and gestation-specific **treatment-threshold graphs** to indicate
whether the infant is at or above the **phototherapy** or **exchange-transfusion**
threshold. It is a **classification**, not an additive score, and it does not
diagnose the cause of jaundice.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, classification engine (zone lookup + threshold
comparison), two consolidated front-ends (`front-end-with-html`,
`front-end-with-svelte`), the Rust Axum JSON-API crate, and the generated
representations (XML, FHIR R5, protobuf, OpenAPI). Out of scope: hosted
deployment, authentication, multi-tenancy, diagnosis of jaundice aetiology, and
infants outside the supported gestational range of the threshold charts.

## 3. Data model

A single logical assessment record. Fields default to `''` (text/enum) or `null`
(numeric/date/time) when unanswered.

**Context and identification.**

| Field | Type | Notes |
| --- | --- | --- |
| `clinicianName` | text | assessing clinician |
| `clinicianRole` | enum | midwife / neonatal-nurse / paediatrician / other |
| `assessedAt` | timestamp | date and time of assessment |
| `careSetting` | enum | postnatal-ward / neonatal-unit / midwife-led-unit / community / other |
| `infantIdentifier` | text | local identifier |
| `sex` | enum | infant sex |
| `bornAt` | timestamp | date and time of birth |
| `gestationalAgeWeeks` | numeric (weeks) | gestational age at birth; selects the threshold curve |

**Measurement inputs.**

| Field | Type | Notes |
| --- | --- | --- |
| `ageHours` | numeric (hours) | age at measurement; nomogram x-axis (may be derived from `bornAt` and `assessedAt`, or entered directly) |
| `totalSerumBilirubin` | numeric (µmol/L) | measured TSB; nomogram y-axis |
| `measurementMethod` | enum | serum / transcutaneous |

**Risk factors (each yes/no enum).**

| Field | Criterion |
| --- | --- |
| `gestationUnder38Weeks` | gestational age < 38 weeks |
| `previousSiblingJaundice` | previous sibling required phototherapy / had neonatal jaundice |
| `exclusiveBreastfeeding` | exclusively breastfed |
| `bruisingOrCephalohaematoma` | significant bruising or cephalohaematoma |
| `bloodGroupIncompatibility` | ABO / Rhesus incompatibility or positive DAT |
| `onsetUnder24Hours` | jaundice onset before 24 hours of age |

**Derived (never stored as input).** `ageHours` (when computed), `riskZone`,
`percentileBand`, `phototherapyThreshold`, `exchangeThreshold`,
`abovePhototherapy`, `aboveExchange`, `firedRiskFactors[]`, `flaggedIssues[]`.

## 4. Classification algorithm

Pure function, no I/O. Two independent lookups against tabulated curves.

**(a) Zone lookup (prediction).** Interpolate the 40th / 75th / 95th percentile
TSB tracks at `ageHours`, then band the measured TSB:

```
riskZone = TSB <  p40 ? 'low'
         : TSB <  p75 ? 'low-intermediate'
         : TSB <  p95 ? 'high-intermediate'
         :              'high'
percentileBand mirrors riskZone (<40 / 40-75 / 75-95 / >=95)
```

The tracks are those of Bhutani *et al.* 1999, reprinted as Figure 2 of the AAP
2004 guideline. The source is a figure, not a table, so the values are readings of
that figure at 4-hour steps from 12 to 148 hours, taken from the open-source
[biligram](https://github.com/dmr001/biligram) tool and converted with
1 mg/dL = 17.1 µmol/L. Some anchor points (mg/dL):

| Age (h) | 40th | 75th | 95th |
| --- | --- | --- | --- |
| 24 | 4.9 | 6.1 | 7.8 |
| 48 | 8.6 | 10.8 | 13.2 |
| 72 | 11.2 | 13.4 | 15.9 |
| 96 | 12.3 | 15.2 | 17.4 |
| 120 | 13.2 | 15.8 | 17.7 |

No zone is assigned below 35 weeks' gestation, before 12 hours or after 148 hours:
the nomogram does not cover them.

**(b) Threshold comparison (treatment signal).** NICE CG98, by gestational age in
completed weeks and age in hours.

*38 weeks or more* — the NICE threshold table (µmol/L), joined by straight lines:

| Age (h) | 0 | 6 | 12 | 18 | 24 | 30 | 36 | 42 | 48 | 54 | 60 | 66 | 72 | 78 | 84 | 90 | 96+ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Phototherapy | 100 | 125 | 150 | 175 | 200 | 212 | 225 | 237 | 250 | 262 | 275 | 287 | 300 | 312 | 325 | 337 | 350 |
| Exchange | 100 | 150 | 200 | 250 | 300 | 350 | 400 | 450 | 450 | 450 | 450 | 450 | 450 | 450 | 450 | 450 | 450 |

*23 to 37 weeks* — the formula behind the NICE treatment threshold graphs:

```
from 72 h:   phototherapy = weeks × 10 − 100      exchange = weeks × 10
before 72 h: a straight line to that value from 40 (phototherapy) or 80 (exchange) at birth
```

Below 23 weeks, or from 28 days of age, NICE gives no threshold and none is shown.

A TSB exactly on a line counts as reaching it. The NICE table is headed ">", and
its measurement recommendations say "at or above"; this form takes the more
cautious reading.

**(c) Missing inputs.** Age, TSB and gestational age are all needed
([incomplete assessments](../../../spec/incomplete-assessment/index.md)).

- While one is missing, a low or low-intermediate zone and "below threshold" are
  withheld, and the result is shown as "Incomplete".
- A raised result is still shown, marked provisional. The TSB is compared with the
  highest line the missing input allows (the 38-week line, the 96-hour value), so
  "at or above" is certain.
- `abovePhototherapy` and `aboveExchange` are `null` when the comparison is open.

Reference cases: 28 weeks, 96 h, 220 µmol/L is at or above phototherapy (180) and
below exchange (280). 40 weeks, 48 h, 360 µmol/L is at or above phototherapy (250)
and below exchange (450).

## 5. Flagged issues (red flags)

Emitted independently of the zone, each with a priority:

- **Above exchange-transfusion threshold** (high, urgent) — `aboveExchange`:
  medical emergency; urgent senior / neonatal review and preparation for exchange
  transfusion.
- **Above phototherapy threshold** (high) — `abovePhototherapy`: start
  phototherapy per the gestation-specific chart and repeat TSB.
- **High-risk zone** (high) — `riskZone == 'high'`: TSB ≥ 95th percentile for
  age; ensure timely re-testing and treatment review.
- **Rapid rise** — not raised: the form does not collect an earlier TSB. NICE
  treats more than 8.5 µmol/L per hour as rapid.
- **Early jaundice** (high) — `onsetUnder24Hours`: jaundice within 24 hours is
  pathological until proven otherwise; urgent investigation.
- **Risk factors present** (medium) — any of the risk-factor flags set: lower the
  effective threshold and reassess sooner.
- **High-intermediate zone** (medium) — `riskZone == 'high-intermediate'`:
  closer surveillance and earlier re-measurement.
- **No NICE threshold** (medium) — below 23 weeks, or age outside 0 to 28 days.
- **Gestation outside the nomogram** (low) — below 35 weeks: no zone assigned.
- **Out-of-range age** (low) — `ageHours` outside 12–148 h: no zone assigned; the
  NICE thresholds still apply.
- **Incomplete assessment** (low) — `ageHours`, `totalSerumBilirubin` or
  `gestationalAgeWeeks` missing: names what is missing.

## 6. Inputs and outputs

**Input.** A typed assessment object whose shape mirrors the SQL schema in
`sql/`. Unanswered text/enum fields default to `''`; unanswered numeric, date,
and time fields default to `null`.

**Output.** A classification object emitted by the engine:

```ts
{
  ageHours: number | null;
  riskZone: 'low' | 'low-intermediate' | 'high-intermediate' | 'high' | null;
  percentileBand: '<40' | '40-75' | '75-95' | '>=95' | null;
  phototherapyThreshold: number | null;
  exchangeThreshold: number | null;
  abovePhototherapy: boolean | null; // null: a missing input leaves it open
  aboveExchange: boolean | null;
  missingItems: string[];
  provisional: boolean;              // shown although an input is missing
  firedRiskFactors: FiredRiskFactor[];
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

- `bin/test-form bhutani-bilirubin-nomogram` exits cleanly.
- The classification engine is pure (no side effects, no I/O) and unit-tested,
  covering each zone boundary (below/at p40, p75, p95), each threshold boundary
  (just below / at the phototherapy and exchange lines), gestation-curve
  selection, out-of-range age, and missing inputs.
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

- NICE CG98, *Jaundice in newborn babies under 28 days*:
  [threshold table](https://www.nice.org.uk/guidance/cg98/chapter/recommendations) and
  [full guideline](https://www.nice.org.uk/guidance/cg98/evidence/full-guideline-245411821),
  section 7 (formula for babies under 38 weeks)
- Bhutani V.K. *et al.* *Pediatrics* 1999; 103(1):6–14
- American Academy of Pediatrics. *Pediatrics* 2004; 114(1):297–316, Figure 2
- [`index.md`](../index.md) — form description and risk-zone model
- [`AGENTS.md`](../AGENTS.md) — agent instructions
- [`plan.md`](../plan.md) — implementation roadmap
- [`tasks.md`](../tasks.md) — task tracking
- [`/spec.md`](../../../spec.md) — system-level specification
- [`/AGENTS.md`](../../../AGENTS.md) — cross-cutting agent instructions

## 11. Verify

```sh
bin/test-form bhutani-bilirubin-nomogram
```
