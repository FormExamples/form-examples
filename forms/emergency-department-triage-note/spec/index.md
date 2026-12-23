# Emergency Department Triage Note — specification

This file is the **living domain spec** for this form. It captures the contract
each implementation (SQL schema, generated representations, front-ends, and Rust
back-end) must satisfy. Treat it as the source of truth for behaviour — update
the spec before changing code.

Slug: `emergency-department-triage-note`

## 1. Purpose

A first-contact ED triage assessment. It records arrival, presenting complaint,
brief history, triage vital signs, and a pain score, then **classifies** the
patient into one of the five Manchester Triage System (MTS) priority levels,
each with a fixed **target time** to first clinical assessment. It computes a
supporting NEWS2 aggregate and raises red-flag issues. It is a prioritization
tool, not a diagnosis or a numeric additive score.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, classification engine, two consolidated front-ends
(`front-end-with-html`, `front-end-with-svelte`), the Rust Axum JSON-API crate,
and the generated representations (XML, FHIR R5, protobuf, OpenAPI). Out of
scope: hosted deployment, authentication, multi-tenancy, disposition/treatment
decisions, paediatric early-warning scoring (PEWS).

## 3. Data model

A single logical triage record. Fields default to `''` (text/enum) or `null`
(numeric/date/time) when unanswered.

**Context and arrival.**

| Field | Type | Notes |
| --- | --- | --- |
| `nurseName` | text | triage nurse |
| `triagedAt` | timestamp | date and time of triage |
| `careSetting` | enum | emergency-department / urgent-treatment-centre / minor-injuries-unit |
| `arrivalMode` | enum | walk-in / ambulance / other |
| `arrivedAt` | timestamp | time of arrival |
| `referralSource` | text | self / GP / ambulance service / other |

**Identification.**

| Field | Type | Notes |
| --- | --- | --- |
| `patientIdentifier` | text | local identifier |
| `ageBand` | enum | paediatric (under 16) / adult (16 to 64) / older-adult (65 or over) |
| `sex` | enum | patient sex |

**Presenting complaint.**

| Field | Type | Notes |
| --- | --- | --- |
| `presentingComplaint` | text | chief complaint |
| `briefHistory` | text | relevant history |
| `symptomOnset` | text | onset timing |

**Vital signs (NEWS2 inputs).**

| Field | Type | Notes |
| --- | --- | --- |
| `respiratoryRate` | numeric (breaths/min) | NEWS2 |
| `oxygenSaturation` | numeric (% SpO₂) | NEWS2 (scale 1) |
| `oxygenSupplemental` | enum (yes/no) | NEWS2 +2 when yes |
| `systolicBloodPressure` | numeric (mmHg) | NEWS2 |
| `pulse` | numeric (bpm) | NEWS2 |
| `temperature` | numeric (°C) | NEWS2 |
| `consciousnessAcvpu` | enum (A/C/V/P/U) | NEWS2 (alert = 0; C/V/P/U = 3) |
| `glasgowComaScale` | numeric (3–15) | optional; below 15 it forces a minimum level |
| `painScore` | numeric (0–10) | pain discriminator |

**Discriminator flags (each enum yes/no).** `airwayThreat`, `breathingInadequate`,
`circulationShock`, `haemorrhageMajor`, `consciousnessReduced`, `seizureActive`,
`focalNeurology`, `sepsisFeatures`, `chestPainCardiac`, `strokeFeatures`,
`paediatricRedFlag`.

**Derived (never stored as input).** `news2Total`, `news2AnyParameterThree`,
`firedDiscriminators[]`, `priorityLevel`, `priorityColour`, `priorityName`,
`targetMinutes`, `flaggedIssues[]`.

## 4. Classification algorithm

Pure function, no I/O. The engine does **not** sum a total. It selects the most
urgent MTS level justified by the findings.

1. **Evaluate discriminators.** Each discriminator flag maps to a minimum MTS
   level:
   - Level 1 (Immediate): `airwayThreat`, `breathingInadequate` (severe),
     `circulationShock`, `haemorrhageMajor` (catastrophic), `consciousnessAcvpu` U,
     `glasgowComaScale` 8 or less, `seizureActive`.
   - Level 2 (Very urgent): `consciousnessReduced`, `consciousnessAcvpu` C/V/P,
     `glasgowComaScale` 9–14, `focalNeurology`,
     `strokeFeatures`, `chestPainCardiac`, `sepsisFeatures`,
     `paediatricRedFlag`, `painScore ≥ 7`, `oxygenSaturation < 92`.
   - Level 3 (Urgent): moderate `painScore` 4–6, moderate physiological
     derangement.
   - Level 4 (Standard) / Level 5 (Non-urgent): when no discriminator fires; NEWS2 0
     and pain score 0 give Level 5. See step 5.

   ACVPU and the Glasgow Coma Scale are both checked, and the worse one decides. MTS
   lists "altered conscious level" as a Very urgent general discriminator but gives no
   Glasgow Coma Scale cut-off. The Level 1 cut-off of 8 follows NICE NG232, which asks
   for early advanced airway support at a score of 8 or less.

2. **Compute NEWS2 (aged 16 or over only).** Aggregate the vital-sign sub-scores per
   RCP NEWS2 (2017). Set `news2AnyParameterThree` if any single parameter scores 3. The
   RCP says NEWS2 should not be used under the age of 16, so for the `paediatric` age
   band nothing is scored: `news2Applies` is false and `news2Total` is `null`. An
   unanswered age band is scored as an adult, because that can only raise the level.

3. **Apply NEWS2 escalation.** If `news2Total ≥ 7` or `news2AnyParameterThree`,
   force the level to at least 2 (Very urgent) and raise a deterioration flag. A
   NEWS2 of 5–6 forces at least Level 3 (Urgent).

4. **Assign.** `priorityLevel` = the most urgent (lowest number) level from
   steps 1 and 3. Derive `priorityColour`, `priorityName`, and `targetMinutes`
   from the level:

   | Level | Colour | Name | `targetMinutes` |
   | --- | --- | --- | --- |
   | 1 | Red | Immediate | 0 |
   | 2 | Orange | Very urgent | 10 |
   | 3 | Yellow | Urgent | 60 |
   | 4 | Green | Standard | 120 |
   | 5 | Blue | Non-urgent | 240 |

5. **Withhold a reassuring level.** Levels 4 and 5 say it is safe to wait, so they are
   given only when every finding is recorded — age band, the seven NEWS2 observations,
   pain score, and all eleven discriminator questions — and the vital signs have been
   scored. Otherwise `priorityLevel` is `null`, shown as "Incomplete"
   ([`/spec/incomplete-assessment/`](../../../spec/incomplete-assessment/index.md)).
   Level 2 or 3 with a finding missing is shown as "At least" (`provisional`).
   A NEWS2 aggregate with an observation missing is `null`, or a minimum ("at least")
   once the recorded observations reach 5.
   For a patient under 16 the engine cannot judge the vital signs, so it never gives
   Level 4 or 5; score a paediatric early-warning chart (PEWS) first.

Reference cases, worked by hand:

| Case | Result |
| --- | --- |
| Glasgow Coma Scale 6, ACVPU Alert, adult, everything else normal | Level 1 (the score of 6); NEWS2 0; flag that the two disagree |
| RR 28 (3), SpO₂ 91 (3) on oxygen (2), SBP 82 (3), pulse 128 (2), V (3), 35.8 °C (1) | NEWS2 17 |
| Aged 5, RR 26, pulse 118, SBP 98, everything else normal | no NEWS2, level withheld; as an adult this would score 3 + 2 + 2 = 7, Level 2 |

## 5. Flagged issues (red flags)

Emitted independently of the assigned level, each with a priority:

- **Life threat / category 1** (high) — any Level-1 discriminator fires: move to
  resuscitation immediately.
- **Sepsis / high NEWS2** (high) — `sepsisFeatures`, or `news2Total ≥ 7`, or any
  parameter scoring 3: escalate, start sepsis screen, senior review.
- **Time-critical presentation** (high) — `chestPainCardiac`, `strokeFeatures`,
  or `paediatricRedFlag`: prioritize onto the relevant pathway.
- **Severe pain** (medium) — `painScore ≥ 7`: analgesia and Very-urgent review.
- **Conscious level entries disagree** (medium) — `consciousnessAcvpu` A with
  `glasgowComaScale` below 15: re-check; NEWS2 uses ACVPU and may be too low.
- **Vital signs not scored** (medium) — age band `paediatric`: use a paediatric
  early-warning chart.
- **Incomplete triage** (low) — any finding in step 5 missing: names what is missing;
  the category is withheld or may understate risk.

## 6. Inputs and outputs

**Input.** A typed triage object whose shape mirrors the SQL schema in `sql/`.
Unanswered text/enum fields default to `''`; unanswered numeric, date, and time
fields default to `null`.

**Output.** A classification object emitted by the engine:

```ts
{
  news2Applies: boolean;             // false under 16
  news2Total: number | null;
  news2Complete: boolean;            // false = news2Total is a minimum
  news2AnyParameterThree: boolean;
  firedDiscriminators: FiredDiscriminator[];
  priorityLevel: 1 | 2 | 3 | 4 | 5 | null;   // null = Incomplete
  priorityColour: 'red' | 'orange' | 'yellow' | 'green' | 'blue' | '';
  priorityName: 'Immediate' | 'Very urgent' | 'Urgent' | 'Standard' | 'Non-urgent' | '';
  targetMinutes: 0 | 10 | 60 | 120 | 240 | null;
  provisional: boolean;              // the level is a minimum
  missingItems: string[];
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

- `bin/test-form emergency-department-triage-note` exits cleanly.
- The classification engine is pure (no side effects, no I/O) and unit-tested,
  covering each MTS level 1–5, the NEWS2 escalation thresholds (5–6 → Level 3;
  ≥ 7 or any-parameter-3 → Level 2), the pain-score bands (≥ 7, 4–6), and the
  "highest discriminator wins" selection.
- Every level maps to its fixed colour, name, and target time (0 / 10 / 60 / 120
  / 240 minutes).
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md)) and
  pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).

## 9. Compliance

Inherits the monorepo compliance baseline: MDCG 2019-11 Rev.1 (EU MDR/IVDR), UK
Medical Devices Regulations 2002, ISO/IEC/IEEE 26514:2022, UK MHRA Software and
AI as a Medical Device. Form-specific classification is recorded in
[`index.md`](../index.md) and [`AGENTS.md`](../AGENTS.md) where it differs from
the baseline.

## 10. References

- Royal College of Physicians, *National Early Warning Score (NEWS) 2*, 2017; the age
  limit is repeated in NHS England's
  [adoption resources](https://www.england.nhs.uk/wp-content/uploads/2019/12/Resources_to_support_the_adoption_of_NEWSFINAL.pdf).
- NICE NG232, *Head injury: assessment and early management*, 2023, recommendation 1.4.6.
- [`index.md`](../index.md) — form description and classification details
- [`AGENTS.md`](../AGENTS.md) — agent instructions
- [`plan.md`](../plan.md) — implementation roadmap
- [`tasks.md`](../tasks.md) — task tracking
- [`/spec.md`](../../../spec.md) — system-level specification
- [`/AGENTS.md`](../../../AGENTS.md) — cross-cutting agent instructions

## 11. Verify

```sh
bin/test-form emergency-department-triage-note
```
