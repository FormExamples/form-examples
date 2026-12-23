# Pre-operative Assessment by Clinician — specification

This file is the **living domain spec** for this form. It captures the contract each implementation (SQL schema, generated representations, front-ends, and Rust backend) must satisfy. Treat it as the source of truth for behaviour — update the spec before changing code.

Slug: `pre-operative-assessment-by-clinician`

## 1. Purpose

A UK NHS–aligned, clinician-driven pre-operative assessment that records
**objective findings** (history, examination, vitals, laboratory results, imaging)
and computes an **ASA Physical Status grade** (I–VI), a composite perioperative
risk level, and a set of safety-critical flags. The output is a signed clinician
report with an anaesthesia plan suitable for the pre-operative record.

This form is the clinician counterpart to a patient self-report pre-operative
questionnaire: it is completed by an anaesthetist, surgeon, pre-op assessment
nurse, or perioperative physician rather than by the patient. It is aligned with
CPOC's _Preoperative Assessment and Optimization for Adult Surgery_ (June 2021)
and the Geeky Medics _Anaesthetic Pre-operative Assessment OSCE Guide_, and is
intended to support shared decision-making under the Montgomery consent
standard.

Full design description: [`index.md`](../index.md).

## 2. Scope

In scope: the schema, scoring engine, four front-ends (form + dashboard, each in HTML and SvelteKit), and the Rust full-stack crate listed in §5. Out of scope: hosted deployment, authentication, multi-tenancy.

## 3. Scoring system

- **Primary instrument:** ASA Physical Status Classification (I–VI) computed on
  objective clinician findings, with a clinician override + reason.
- **Secondary instruments:** Mallampati airway class (I–IV), Revised Cardiac
  Risk Index (RCRI, 0–6), STOP-BANG OSA screening (0–8), Clinical Frailty Scale
  (1–9), Duke Activity Status Index (DASI), ECOG performance status.
- **Composite perioperative risk:** Low / Moderate / High / Critical, driven by
  the worst-band finding across instruments (max-grade algorithm).
- **Fail-safe default for an affirmed-recent stroke/TIA with no day count:**
  when a clinician answers `recentStrokeTia: 'yes'` but has not yet entered
  `daysSinceStrokeTia`, the engine treats the missing count as recent (`<= 90`
  days), firing R-ASA-IV-02 rather than silently defaulting to ASA I. An
  affirmed-recent event with no day count on record must never grade lower
  than one with a known recent day count. Fixed 2026-09-06; previously
  verified and documented (not silently patched) in
  `examples/personas.json`.

| Category | Drivers                                                                                                                                            |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Low      | ASA I–II, Mallampati I–II, RCRI 0, STOP-BANG 0–2, CFS 1–3 — routine anaesthesia                                                                    |
| Moderate | any single mid-band finding — additional planning, senior review optional                                                                          |
| High     | ASA III, Mallampati III–IV, RCRI ≥ 2, STOP-BANG ≥ 5, CFS 5–6 — senior anaesthetist review, consider enhanced care                                  |
| Critical | ASA IV–V, predicted difficult airway plus significant cardiorespiratory comorbidity, CFS ≥ 7 — MDT pre-op review, consider critical care admission |

### Incomplete assessments

Implements [`spec/incomplete-assessment/`](../../../spec/incomplete-assessment/). An
unanswered question is not a normal answer.

- **Scored items.** ASA: systolic and diastolic blood pressure, oxygen saturation,
  weight, height, ischaemic heart disease, MI within 3 months, active angina, severe
  valve dysfunction, pacemaker or ICD, stroke or TIA, recent stroke or TIA, asthma,
  COPD, smoking status, diabetes type, diabetes control (unless there is no diabetes),
  dialysis, chronic liver disease and Clinical Frailty Scale. RCRI: the six Lee
  criteria. STOP-BANG: the eight questions. Mallampati class. The five Fried
  criteria count once one of them is answered.
- **Test results are not required** (eGFR, HbA1c, glucose, ECG, echocardiogram, FEV₁),
  because NICE NG45 does not ask for them in every patient. They count when recorded.
  Creatinine is the exception: it is a Lee criterion.
- **Withheld.** While an item is unanswered, ASA I, RCRI 0, STOP-BANG 0–2, Fried "robust"
  and composite Low are not shown: the grade or band is `''`, the score is `null`, and
  the page says "Incomplete".
- **Provisional.** A higher result is shown as "At least …" (`provisional`).
- `missingItems` lists the unanswered items, and `F-INCOMPLETE` (medium) names them.
- A clinician's final ASA grade is always shown as entered.

### Safety flags that do not wait

- `F-MALIGNANT-HYPERTHERMIA` (high): a family history of anaesthetic complications.
- `F-PREVIOUS-ANAESTHETIC-ISSUE` (medium): any previous anaesthetic problem.
- SpO₂ below 92% counts as "on room air" unless the clinician says it was not.
- Recent COVID-19 with no day count counts as within 7 weeks.
- A latex allergy with no severity recorded is not assumed to be mild.

### Published sources for the reference personas

- American Society of Anesthesiologists, _Statement on ASA Physical Status
  Classification System_ (amended 13 December 2020): a history of MI more than 3 months
  ago is ASA III. <https://www.asahq.org/standards-and-practice-parameters/statement-on-asa-physical-status-classification-system>
- Lee T.H. _et al._, _Circulation_ 1999; 100:1043–9: one point for each of six criteria.

## 4. Inputs and outputs

**Inputs.** A typed assessment object whose shape mirrors the SQL schema in `sql/` (13 migration files). Unanswered text and enum fields default to `''`; unanswered numeric, date, and time fields default to `null`.

**Outputs.** A grading object emitted by the engine: scoring result (per the instrument named in §3), `firedRules[]`, `additionalFlags[]`, and a clinical / administrative report. Rendered as HTML in the browser, exported as PDF via the SvelteKit endpoint, and convertible to FHIR R5 Bundle, XML, JSON, CSV, or TSV.

## 5. Artefacts

Required artefacts and their current status:

| Subdirectory               | Role                                               |
| -------------------------- | -------------------------------------------------- |
| `sql`                      | source of truth                                    |
| `xml`                      | generated                                          |
| `fhir`                     | generated                                          |
| `protobuf`                 | generated                                          |
| `openapi`                  | generated                                          |
| `front-end-with-html`      | HTML + Lily (wizard + dashboard) — not implemented |
| `front-end-with-svelte`    | SvelteKit (wizard + dashboard) — not implemented   |
| `back-end-with-axum`       | Rust + Axum JSON API                               |
| `back-end-with-axum-setup` | generated scaffold script                          |

Generated artefacts (XML, FHIR R5, Protocol Buffers, OpenAPI, Axum setup script) are never hand-edited; re-run the generators in [`/AGENTS.md`](../../../AGENTS.md) §Tools after schema changes.

## 6. Acceptance criteria

- `bin/test-form pre-operative-assessment-by-clinician` exits cleanly.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.
- The HTML front-ends conform to the Lily HTML headless contract
  ([`forms/AGENTS-front-end-html.md`](../../AGENTS-front-end-html.md)).
- The SvelteKit front-ends conform to the Lily Svelte headless contract
  ([`forms/AGENTS-front-end-svelte.md`](../../AGENTS-front-end-svelte.md))
  and pass `pnpm check` and `pnpm test`.
- The Rust crate builds (`cargo build`) and tests pass (`cargo test`).
- `bin/lily-html-refactor --check pre-operative-assessment-by-clinician` reports no drift.
- LocalStorage keys preserve draft state across reloads:
  - `pre-operative-assessment-by-clinician.front-end-with-html.v1` (HTML)
  - `pre-operative-assessment-by-clinician.front-end-with-svelte.v1` (SvelteKit)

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
bin/test-form pre-operative-assessment-by-clinician
```
