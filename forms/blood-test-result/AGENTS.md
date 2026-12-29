# Blood Test Result — agent instructions

Blood / pathology test result (report). A reporting clinician completes a
single-page wizard recording the quantitative analyte **result values** the
laboratory measured and a structured **interpretation**; the engine computes a
**four-axis interpretation grade** (result classification, abnormality severity /
structured reporting, report completeness, follow-up urgency) plus safety flags,
and produces a structured pathology report.

This is the **result/report counterpart** to `blood-test-request` (a referral /
test order). It mirrors the `ct-scan-test-result` **gold template**; keep it
faithful to the conventions below.

## Result semantics

A result form records *what the test measured and what it means* — it is **not**
a referral. The source-of-truth record is `blood_test_result`; the clinician is
the report **author/signer** (pathologist, reporting biomedical or clinical
scientist, authorizing clinician), not a requester. The engine combines reported status and flags
with specimen quality and the eGFR and HbA1c bands.

## Source of truth

`sql/` is the schema source of truth. After editing it, regenerate derived
artefacts (XML, FHIR R5, protobuf, TypeSpec, OpenAPI, Axum setup, examples,
`spec/`, `CHANGELOG.md`) with the repo generators in `bin/` — never hand-edit
generated files.

## Result values

The result stores nullable `NUMERIC` analyte values across the common panels
(FBC, U&E / renal, LFT, inflammation, glycaemic, endocrine, haematinics,
coagulation). Null means the analyte was not measured. Require at least
one measured value. Laboratory ranges are background information in
[`doc/clinical-references.md`](doc/clinical-references.md). The critical
alert depends on the reporter's critical status or tick. Numeric panic
thresholds are not implemented.

## Four-axis grading contract

Pure function over the result returning:
`{ resultClassification, abnormalitySeverity + reportingCategory,
reportCompletenessPercent, followUpUrgency + targetTimeframe +
recommendedAction, recommendation, firedRules[], flags[] }`. Rule IDs are
identical across every front-end and the back-end.

- **Axis A — result classification:** normal / abnormal / critical / inconclusive.
- **Axis B — severity & structured reporting:** abnormalitySeverity
  (none / minor / moderate / major) plus a free `reportingCategory` label
  (e.g. an eGFR CKD stage or a glycaemic band).
- **Axis C — report completeness:** 0–100 % of mandatory report sections
  (history, results, comparison, findings, impression).
- **Axis D — follow-up urgency:** routine / recommended / urgent / critical-alert,
  with a target timeframe and a recommended action.

A **critical (panic) value** (`critical_value_present`) **auto-escalates** Axis A
to *critical* and Axis D to *critical-alert* and raises the
`critical-result-alert` flag regardless of the other axes. An
**abnormal-but-not-critical** result (`abnormal_results_present`) maps to Axis A
*abnormal* and Axis D *recommended*. Choose the least-urgent band only when no
rule fires
and the report is complete ([rule](spec/index.md)).

## Conventions

- camelCase in TypeScript / front-end serde; snake_case in SQL.
- Empty string `''` for unanswered text / enum; `null` for unanswered numeric /
  date / time.
- UUIDv4 primary keys; `created_at` / `updated_at` / `deleted_at` on every table.
- Single continuous single-page wizard — no multi-page forms.

See [`index.md`](index.md) for the clinical overview and [`spec/`](spec) for the
living contract.
