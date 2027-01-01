# Changelog

All notable repository-level changes are recorded here. The format is based on
[Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and the project
aims to follow [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

**Two scopes, deliberately.** This file records changes to the *repository*: the
conventions every form obeys, the toolchain, the CI gates, the fleet-wide
rollouts. Each form additionally carries its own `forms/<slug>/CHANGELOG.md`
under the same format, versioned independently, for changes to that form's
schema, engine, and front-ends.

Sections before `[1.0.0]`'s date are dated milestones reconstructed from git
history (no release existed yet); git history remains the authoritative record
for them.

## [Unreleased]

## [3.2.0] - 2027-01-01

### Added

- Add **36 public-domain clinical health calculators** (Wave 3, bringing the
  fleet from 460 to **496** forms, with all **493 of 493** scored forms at
  >=99.0% HTML and Svelte engine line coverage — 99.9% fleet average — and
  **137** published clinical instruments catalogued in `docs/instruments.md`):
  - **Renal, fluid, acid-base & cardiopulmonary calculators (9):**
    `creatinine-clearance-cockcroft-gault-calculator` (Cockcroft-Gault CrCl),
    `fractional-excretion-of-sodium-and-urea-calculator` (FENa & FEUrea),
    `free-water-deficit-calculator` (Hypernatraemia Free Water Deficit),
    `maintenance-iv-fluids-holliday-segar-calculator` (Holliday-Segar 4-2-1),
    `winters-formula-metabolic-acidosis-calculator` (Winter's Formula PaCO2),
    `ganzoni-iron-deficit-calculator` (Ganzoni IV Iron Deficit),
    `mean-arterial-pressure-and-pulse-pressure-calculator` (MAP & Pulse Pressure),
    `a-a-oxygen-gradient-and-p-f-ratio-calculator` (A-a Gradient & PaO2/FiO2),
    and `friedewald-and-sampson-ldl-cholesterol-calculator` (Friedewald & NIH Sampson LDL).
  - **Cardiovascular, metabolic & anthropometric calculators (9):**
    `target-heart-rate-and-karvonen-zone-calculator` (Tanaka Max HR & Karvonen HRR),
    `ankle-brachial-pressure-index-calculator` (ABPI / ABI),
    `pack-years-smoking-and-lung-screening-calculator` (Pack-Years & LDCT Eligibility),
    `basal-metabolic-rate-mifflin-st-jeor-calculator` (Mifflin-St Jeor BMR & TDEE),
    `ideal-and-adjusted-body-weight-calculator` (Devine IBW & AdjBW),
    `waist-to-height-and-waist-to-hip-ratio-calculator` (WHtR & WHR),
    `homa-ir-insulin-resistance-calculator` (HOMA-IR),
    `hba1c-to-estimated-average-glucose-calculator` (ADAG HbA1c <-> eAG), and
    `body-fat-percentage-navy-calculator` (US Navy Body Fat %).
  - **Pharmacology, dosing, obstetrics & paediatrics calculators (9):**
    `morphine-milligram-equivalents-calculator` (CDC MME),
    `corticosteroid-equivalence-calculator` (Prednisolone Equivalent Dose),
    `paediatric-weight-based-dose-calculator` (mg/kg/day & Liquid Volume),
    `iv-infusion-drip-rate-and-mcg-kg-min-calculator` (mL/hr, gtt/min & mcg/kg/min),
    `warfarin-time-in-therapeutic-range-calculator` (Rosendaal TTR),
    `corrected-phenytoin-winter-tozer-calculator` (Winter-Tozer Corrected Phenytoin),
    `estimated-due-date-and-gestational-age-calculator` (Naegele EDD & Gestational Age),
    `mid-parental-target-height-calculator` (Tanner Mid-Parental Target Height), and
    `paediatric-schwartz-egfr-calculator` (Bedside Schwartz Paediatric eGFR).
  - **Neonatology, hypertension, oncology, hepatology & CKD-MBD calculators (9):**
    `neonate-weight-loss-percentage-calculator` (Newborn Weight Loss %),
    `corrected-gestational-age-preterm-calculator` (Preterm Corrected Age),
    `home-blood-pressure-monitoring-average-calculator` (HBPM 7-Day Average),
    `carboplatin-calvert-dosing-calculator` (Calvert AUC Dosing),
    `absolute-neutrophil-count-calculator` (ANC & CTCAE Neutropenia Grade),
    `ukeld-liver-transplant-score-calculator` (NHSBT UKELD),
    `mascc-febrile-neutropenia-risk-index` (MASCC Risk Index),
    `apri-liver-fibrosis-score-calculator` (APRI Liver Fibrosis Score), and
    `calcium-phosphate-product-and-ckd-mbd-calculator` (Ca x PO4 & CKD-MBD).
- Add **38 additional clinical, specialty, safety, and statutory forms**
  (Wave 2, bringing the fleet from 422 to **460** forms, with all **457 of
  457** scored forms at >=99.0% HTML and Svelte engine line coverage — 99.9%
  fleet average):
  - **Critical care, airway, perioperative & acute cardiology/electrolytes
    (10):** `richmond-agitation-sedation-scale` (RASS),
    `revised-cardiac-risk-index` (Lee RCRI),
    `stop-bang-sleep-apnoea-screening`, `modified-aldrete-recovery-score`,
    `difficult-airway-lemon-assessment`, `charlson-comorbidity-index`,
    `orbit-bleeding-risk-score` (ORBIT-AF), `qtc-interval-calculator`,
    `corrected-sodium-and-serum-osmolality-calculator`, and
    `modified-rankin-scale` (mRS).
  - **Infectious disease, hepatology, mental health & geriatrics (10):**
    `feverpain-score-for-acute-sore-throat`,
    `lrinec-score-for-necrotizing-fasciitis`,
    `maddrey-discriminant-function-for-alcoholic-hepatitis`,
    `duke-criteria-for-infective-endocarditis` (2023 Duke-ISCVID),
    `phq-9-depression-scale`, `gad-7-anxiety-scale`,
    `audit-alcohol-use-disorders-identification-test` (10-item WHO AUDIT),
    `asrs-v1-1-adult-adhd-screener` (WHO ASRS v1.1),
    `geriatric-depression-scale-15` (GDS-15), and
    `prisma-7-frailty-screening`.
  - **Paediatrics, rheumatology, urology, dermatology & inpatient safety (9):**
    `westley-croup-score`, `clinical-dehydration-scale-for-children` (CDS),
    `das28-rheumatoid-arthritis-activity-score` (DAS28-ESR),
    `basdai-ankylosing-spondylitis-index`,
    `international-prostate-symptom-score` (IPSS),
    `pasi-psoriasis-area-and-severity-index` (PASI), `gout-diagnostic-rule`
    (Janssens), `morse-fall-scale`, and `nhs-vte-risk-assessment` (NICE NG89).
  - **Inpatient safety & US/UK statutory forms (9):**
    `medication-administration-record` (MAR),
    `pressure-ulcer-staging-and-push-tool` (NPIAP/EPUAP + PUSH 3.0),
    `surgical-site-infection-surveillance` (CDC NHSN / UKHSA),
    `united-states-fmla-family-care-certification-wh-380-f`,
    `united-states-vaers-vaccine-adverse-event-report`,
    `united-kingdom-deprivation-of-liberty-safeguards-request` (DoLS Form 1),
    `united-kingdom-driver-and-vehicle-licensing-agency-fep1-form`,
    `united-kingdom-notifiable-infectious-disease-report` (UKHSA NOIDS), and
    `united-kingdom-blue-badge-mobility-assessment`.
- Add **39 new forms** (bringing the fleet from 383 to **422** forms, with all
  **419 of 419** scored forms at >=99.0% HTML and Svelte engine line coverage):
  - **Test-result pair completion (2):** `endoscopy-test-result` and
    `pregnancy-ultrasound-test-result` (including per-persona FHIR R5 bundles
    and synchronized dashboard samples).
  - **Chronic reviews & acute/emergency decision rules (13):**
    `modified-early-obstetric-warning-score` (MEOWS),
    `mental-capacity-assessment` (UK MCA 2005), `adult-safeguarding-referral`
    (UK Care Act 2014 s.42), `asthma-annual-review`, `diabetes-annual-review`,
    `heart-score-for-major-cardiac-events`, `abcd2-score-for-tia-stroke-risk`,
    `canadian-c-spine-rule`, `canadian-ct-head-rule`,
    `pecarn-paediatric-head-injury-rule`,
    `simplified-pesi-score-for-pulmonary-embolism`,
    `alvarado-score-for-appendicitis`, and
    `bisap-score-for-pancreatitis-mortality`.
  - **Inpatient withdrawal, pain, ADL, obstetric, anaesthesia & hepatology
    scores (10):** `four-ts-score-for-heparin-induced-thrombocytopenia`,
    `ciwa-ar-alcohol-withdrawal-scale`, `clinical-opiate-withdrawal-scale`,
    `flacc-paediatric-pain-scale`, `critical-care-pain-observation-tool`,
    `barthel-index-for-activities-of-daily-living`, `lawton-iadl-scale`,
    `bishop-score-for-cervical-ripening`,
    `apfel-score-for-postoperative-nausea-and-vomiting`, and
    `fib-4-index-for-liver-fibrosis`.
  - **Preventive screening, acute clinical safety & US/UK statutory forms
    (14):** `kidney-failure-risk-equation` (KFRE),
    `findrisc-type-2-diabetes-risk-score`, `m-chat-rf-autism-screening`,
    `who-5-well-being-index`, `sepsis-six-care-bundle`,
    `blood-transfusion-administration-record`, `adverse-drug-reaction-report`
    (Naranjo), `sbar-clinical-handover`,
    `united-states-fmla-medical-certification-wh-380-e`,
    `united-states-polst-portable-medical-orders`,
    `united-states-ada-workplace-accommodation-request`,
    `united-kingdom-driver-and-vehicle-licensing-agency-diab1-form`,
    `united-kingdom-driver-and-vehicle-licensing-agency-d4-form`, and
    `united-kingdom-personal-independence-payment-assessment`.
- Catalogue all 25 newly added published clinical instruments in
  [`docs/instruments.md`](docs/instruments.md) (71 instruments total), update
  [`forms/AGENTS.md`](forms/AGENTS.md), ratchet
  `etc/engine-coverage-baseline.tsv`, and regenerate `formexamples.github.io`
  form/example/search data for all 422 forms.

### Changed

- **A low band is no longer reported beside a danger sign** in four scores: Rockall
  (shock or high-risk stigmata), MEWS (reduced consciousness or low blood
  pressure), CURB-65 (systolic pressure below 90, or new confusion) and GRACE
  (cardiac arrest, Killip class II to IV, or systolic pressure below 90) report at
  least the middle band. The published points are unchanged. A clinician still has
  to confirm these rules: see [`docs/clinical-review.md`](docs/clinical-review.md).
- `docs/instruments.md` no longer calls the paediatric early warning score or the
  warfarin time-in-range calculator a published method.

### Fixed

- The findings of the [2026-12-31 audit](docs/audits/2026-12-31.md): wrong and
  falsely reassuring results, number limits that were shown but not enforced, the
  QRISK3 audit trail, lost concurrent updates, progress bars that were always full,
  hollow gates and claims the code did not bear out. Details per form are in each
  form's changelog.
- Gates that compare the engines with something other than themselves:
  `bin/test-reference-cases` (cases worked by hand from each published method, not
  checked by a clinician), `bin/test-unread-answers`, `bin/test-persona-options`,
  a browser test of every number limit, and new property checks.

## [3.1.0] - 2026-12-30

### Added

- Complete all six remaining technical backlog epics:
  - **PQ-TLS negotiated-group verification:** Add `bin/test-pq-tls` (measuring
    real ServerHello `key_share` `X25519MLKEM768` / `0x11ec` over
    `sslmode=verify-full` and failing on classical fallback) and wire the
    `pq-tls` job against TLS 1.3 `postgres:19` in `.github/workflows/ci.yml`.
  - **SQL `provisional` and `missing_items` grade columns:** Add
    `bin/sql-grade-provisional-columns` (wired into CI), adding
    `provisional BOOLEAN NOT NULL DEFAULT FALSE` and
    `missing_items JSONB NOT NULL DEFAULT '[]'::jsonb` to all 367 SQL grade
    tables, propagating migrations/models/controllers via `bin/axum-sql-columns`,
    and regenerating all derived representations (`bin/test-sql-apply`
    `PASS=383 FAIL=0`).
  - **Fleet-wide Axum `PATCH` merge semantics:** Roll out `support/patch.rs`
    and `merge_patch` handlers across all 382 remaining Axum crates (3,641
    files) via `bin/axum-patch-merge` (wired into CI).
  - **Generated Rust CRUD request tests:** Add `bin/axum-crud-tests` (wired
    into CI), generating 2,308 seeded CRUD tests across 376 crates (piloted on
    `apgar-score` and verified against live PostgreSQL).
  - **Property-based scoring-engine tests:** Add `bin/test-engine-properties`
    (wired into CI, 380/380 forms and 9,500 property trials passing) and fix
    empty `rttClockStartDate` withholding across 56 `*-waiting-list-card`
    Svelte engines.
  - **100% of scored forms at >=99% engine coverage:** Add
    `examples/engine-checks.cjs` across all 268 remaining forms, bringing all
    **380 of 380** scored forms to >=99.0% on both HTML (99.8% average) and
    Svelte (99.8% average) in `etc/engine-coverage-baseline.tsv`.
- Implement Phase 15 **P1-03**, **P1-04**, **P1-05**, **P1-07**, and **P1-08**:
  - **P1-08:** Add [`spec/clinical-promotion/`](spec/clinical-promotion/index.md),
    [`docs/clinical-promotion.md`](docs/clinical-promotion.md), and the
    `bin/test-clinical-promotion` CI gate enforcing all nine per-form clinical
    promotion fields and an immutable 40-character commit SHA.
  - **P1-07:** Consolidate `formexamples.github.io` publication onto its single
    authoritative deploy workflow pinned to an immutable `source_rev` commit
    SHA, retire `.github/workflows/deploy-formexamples.yml`, compare advertised
    vs assembled slugs, and stamp `build/build-info.json` in `build-forms.mjs`.
  - **P1-04:** Emit separate `{Resource}`, `{Resource}Create`, and
    `{Resource}Patch` OpenAPI 3.1 schemas across all 383 forms, and implement
    true JSON Merge Patch (`support/patch.rs`) across all six QRISK3 Axum
    controllers with PostgreSQL-backed integration tests.
  - **P1-03:** Implement `GET /api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments`
    (`openapi/hand/routes.yaml` + `controllers/dashboard.rs`), connect QRISK3's
    HTML dashboard with explicit error/retry, empty-database, and demo-mode
    states, and add the fleet-wide `bin/test-client-api-paths` CI gate.
  - **P1-05:** Default all 383 public-demo (`VITE_FORM_EXAMPLES_SITE=1`) Svelte
    stores to in-memory-only drafts via `bin/svelte-demo-in-memory`, publish
    [`docs/privacy-and-access.md`](docs/privacy-and-access.md), and add
    bearer-token authentication, record-level authorization, append-only
    metadata-only `audit_logs`, and PHI-free structured tracing to the QRISK3
    pilot crate.
- Publish [`docs/glossary.md`](docs/glossary.md),
  [`docs/instruments.md`](docs/instruments.md) (46 published clinical
  instruments with reference-case status and reuse/licensing notes), and
  [`docs/foreign-keys.md`](docs/foreign-keys.md) (fleet-wide audit
  of every `*_id` column across 383 SQL schemas), linked from
  [`docs/index.md`](docs/index.md).
- Add Open Graph (`og:*`) and Twitter Card (`twitter:*`) metadata tags to
  `formexamples.github.io/src/routes/+layout.svelte`.
- Check `pnpm-lock.yaml`'s `overrides:` block against `package.json` in
  `bin/svelte-lily-theme-picker-0-4 --check`.

### Changed

- Omit `<deleted_at>` from generated XML sample files and emit optional
  `deleted_at?` in generated DTDs via
  `bin/xml-representations/generate-xml-representations.py`; regenerate all 383
  forms (5,074 files) and validate all 2,537 XML files with `xmllint`.
- Remove unused `migrate`, `package`, and `sv` runtime dependencies from all 362
  affected Svelte front-end `package.json` files and update their
  `pnpm-lock.yaml` lockfiles.
- Archive the three fully triaged December audit reports (`2026-12-22`,
  `2026-12-25`, `2026-12-26`) from `docs/audits/` into git history, move
  [`docs/foreign-keys.md`](docs/foreign-keys.md) into `docs/`, refresh
  `llms.txt`, `llms.json`, both root skills, `AGENTS.md`, and bump the three
  publishable workplace example crates on crates.io to `0.1.5`.

### Fixed

- Complete the remaining four B10 single-answer audit candidates (48 of 48 done):
  flag incomplete LP1F deeds (`RequiredDeedDetailsIncomplete`, `high` priority)
  in `united-kingdom-lasting-power-of-attorney-for-financial-decisions`,
  withhold `abnormalitySeverity` on `inconclusive` reports and remove
  unreachable branches in `urinalysis-test-result`, remove dead branches in
  `united-kingdom-council-tax-discount-application` and `vaccinations-checklist`,
  add 42 single-cleared-answer omission checks (983 total across 70 forms),
  Playwright edited-report tests, and `examples/engine-checks.cjs`, covering
  all four engines to >=99% on both stacks (112 forms fleet-wide).
- Require `completenessPercent === 100` before `accept` (preserving `redirect`
  on `limited` suitability), raise `F-INCOMPLETE-REQUEST-001`, and withhold
  unspecified `triageTier` (`R-TRIAGE-UNSPECIFIED`) in `ultrasound-test-request`;
  withhold `abnormalitySeverity` on `inconclusive` reports and remove the
  unreachable `deriveRecommendation` fallback in `tumor-marker-test-result`;
  add 25 single-cleared-answer omission checks, Playwright edited-report tests,
  and `examples/engine-checks.cjs` for
  `systematic-coronary-risk-evaluation-2-diabetes`, `tumor-marker-test-result`,
  and `ultrasound-test-request`, covering all three engines to >=99% on both
  stacks (109 forms fleet-wide).
- Require emergency status and substitution/dosage-adjustment preferences
  (`RX-CMP-005`..`RX-CMP-008`, `FLAG-INCOMPLETE-001`) before assigning `routine`
  priority in `prescription-request`, remove unreachable `try/catch` blocks in
  `prescription-request` and `return-to-work`, add 18 single-cleared-answer
  omission checks, Playwright edited-report tests, and `examples/engine-checks.cjs`
  for `predicting-risk-of-cardiovascular-disease-events`, `prescription-request`,
  and `return-to-work`, covering all three engines to 100.0% on both stacks
  (106 forms fleet-wide).
- Remove the unreachable `low` fallback in `plastic-surgery-assessment`, add 91
  single-cleared-answer omission checks, Playwright edited-report tests, and
  `examples/engine-checks.cjs` for `plastic-surgery-assessment`,
  `pre-anaesthesia-assessment`, and `pre-operative-assessment-by-clinician`,
  covering all three engines to 100.0% on both stacks (104 forms fleet-wide).
- Require `scanType` before reporting `normal` and withhold
  `abnormalitySeverity` on `inconclusive` reports in `pet-scan-test-result`;
  remove unreachable `try/catch` in `pediatric-assessment` and unused `rule`
  helper in `perioperative-optimization`; add 39 single-cleared-answer omission
  checks and Playwright edited-report tests, covering all three engines to
  >=99% on both stacks (101 forms fleet-wide).
- Remove unreachable `try/catch` blocks in
  `newborn-and-infant-physical-examination` and `obstetrics-assessment`, add 55
  single-cleared-answer omission checks and Playwright edited-report tests for
  `neurodiversity-adjustment-review` and `obstetrics-assessment`, and cover all
  three engines to 100.0% on both stacks.
- Require `specimenType` and `findingsNarrative` before reporting `normal` and
  withhold `abnormalitySeverity` on `inconclusive` reports in
  `microbiology-culture-test-result`; require units, positive lab values,
  dialysis status, and MELD 3.0 `sex` while retaining independent safety flags
  in `model-for-end-stage-liver-disease-score`; add 17 single-cleared-answer
  omission checks, Playwright edited-report tests, and cover both engines to
  100.0% on both stacks.
- Add 44 single-cleared-answer omission checks, Playwright edited-report tests,
  and `examples/engine-checks.cjs` for `medical-information-form-for-air-travel`
  and `medical-operation-note`, covering both engines to 100.0% on both stacks.
- Raise `R-ID-VOL-02` (`caution`) when `sampleVolumeMl` is unrecorded and
  require `completenessPercent === 100` before recommending `accept` in
  `medical-human-leukocyte-and-disease-association-request`; remove the
  unreachable `try/catch` in `medical-error-report`; add 16
  single-cleared-answer omission checks and cover both engines to 100.0% on
  both stacks.
- Require `completenessPercent === 100`, `anticoagulantAgent`/`antiplateletAgent`
  when ticked, non-negative INR/platelets, and `ctHeadStatus === 'done-normal'`
  for suspected raised ICP in `lumbar-puncture-test-request`; classify heavily
  blood-stained taps as `inconclusive` (withholding `abnormalitySeverity`),
  treat `cloudy`/`turbid`/`xanthochromic` appearances as abnormal, require
  `findingsNarrative` and valid non-negative CSF measurements before reporting
  `normal`, and remove unreachable branches in `lumbar-puncture-test-result`;
  add 10 single-cleared-answer omission checks and cover both engines to 100.0%
  on both stacks.
- Preserve abnormal findings over `analysedPercent < 50` in
  `holter-monitor-test-result`, withhold `abnormalitySeverity` on `inconclusive`
  studies, include `predominantRhythm === 'atrial-fibrillation'` and
  `symptomRhythmCorrelation` in `hasAnyAbnormalFinding`, require `monitorType`
  and valid `analysedPercent` / `meanHeartRateBpm` bounds before reporting
  `normal`, remove unreachable branches in `gradeFollowUp` and
  `deriveRecommendation`, add 20 single-cleared-answer omission checks, and
  cover `holter-monitor-test-result` and `inpatient-clinical-note` to 100.0% on
  both stacks.
- Preserve confirmed malignancy and abnormal findings over `inadequate`
  specimens in `histopathology-test-result`, withhold `abnormalitySeverity` on
  `inconclusive` studies, require `specimenType` and `specimenSite` before
  reporting `normal`, include structured tumour fields in
  `hasAnyAbnormalFinding`, remove unreachable branches in
  `deriveRecommendation`, add 9 single-cleared-answer omission checks, and
  cover `hematology-assessment` and `histopathology-test-result` to 100.0% on
  both stacks.
- Classify any `poor`-reliability `hearing-test-result` without abnormal or
  critical findings as `inconclusive` (withholding `abnormalitySeverity`),
  include per-ear hearing-loss type and severity in `hasAnyAbnormalFinding`,
  require `testType` and valid `-10..130` dB HL PTAs before reporting `normal`,
  remove unreachable branches in `genetics-assessment` and `hearing-test-result`,
  add 32 single-cleared-answer omission checks, and cover both engines to
  100.0% on both stacks.
- Require `testType` and `sampleType` before reporting a normal
  `genetic-test-result`, remove unreachable branches in both genetic engines,
  add 25 single-cleared-answer omission checks, and cover `genetic-assessment`
  and `genetic-test-result` to 100.0% on both stacks.
- Treat negative fluid volumes (and negative weights or charting periods) as
  unrecorded in `fluid-balance-chart`, remove unreachable `try/catch` in
  `first-responder-assessment`, add 42 single-cleared-answer omission checks,
  and cover both engines to >=99% on both stacks.
- Require `testType`, `normalExamination` confirmation, valid IOP (`0-100 mmHg`),
  and `retinopathyGrade` before reporting a normal eye vision test result (and
  classify unilateral field defects and `background` retinopathy as abnormal
  even without checkboxes ticked); require `hasFallenInPastYear` and fall-injury
  follow-ups before reporting `low` fall risk; and cover both engines to 100.0%
  on both stacks.
- Withhold `approve` (`request-more-information`, `F-INCOMPLETE-001`) on
  expense reimbursement claims whenever any mandatory Axis B claim field is
  missing or a line amount is non-positive; require cylinder axis and validity
  dates (`birthDate`, `issueDate`, `expiryDate`) before reporting `simple`
  complexity on eye prescriptions; and cover both engines to >=99% on both
  stacks.
- Require rule-evaluated menstrual, GI, urinary, and combined-pill effectiveness
  answers before reporting `mild` severity on endometriosis assessments;
  withhold blank `triageTier`, require `anticoagulantAgent` when anticoagulation
  is ticked, and query incomplete endoscopy test requests (`F-INCOMPLETE-REQUEST-001`)
  while preserving acute and NICE NG12/DG56 2WW escalations; cover both engines
  to 100.0% on both stacks.
- Withhold `complete` status and `low` overall risk on employee onboarding
  checklists whenever any mandatory check is unanswered (while preserving
  critical/high/moderate compliance rules), require `knownDiabetes` and
  valid non-negative lab values before grading endocrinology axes normal
  (and recorded `sex` for testosterone), and cover both engines to >=99%
  on both stacks.
- Query incomplete DEXA bone-density requests and withhold low radiation-dose
  clearance until `pregnancyStatus` and `scanRegion` are recorded (while
  immediately redirecting known or suspected pregnancy). Withhold normal
  echocardiogram results when `echoType`, `normalStudy`, or valid measurements
  are missing, preserve raised abnormal findings on poor-quality studies, and
  cover both engines to 100% on both stacks.
- Withhold normal colonoscopy and cytology results when essential procedure,
  specimen, adequacy, HPV, or structured-finding evidence is missing or
  invalid; preserve raised findings over poor preparation, incomplete extent,
  procedural complications, or unsatisfactory specimens; withhold severity on
  inconclusive studies; and cover both engines to 100% on both stacks.
- Withhold normal coagulation results on compromised specimens. Keep the
  critical DIC alert and check PT before calling APTT prolongation isolated.
  Query incomplete colonoscopy requests while preserving escalations.
  Show both antithrombotic therapies for individual review.
- Withhold routine cardiology discharge advice until management and
  follow-up are recorded. Withhold cervical screening recall on incomplete,
  symptomatic or conflicting records and keep saved cytology editable.
- Recalculate cardiology BMI and MET estimates from current answers and
  preserve raised findings on incomplete assessments. Check stress test
  details, submaximal exercise and conflicting conclusions before reporting
  a normal result.
- Withhold normal blood and bronchoscopy results when essential evidence
  is missing or specimen or procedure quality is in doubt. Preserve raised
  findings, including bleeding recorded as a procedural complication.
- Recalculate birth control BMI from current measurements on import.
  Withhold routine cross-match advice when unit evidence is missing and
  preserve reported escalations and simultaneous warnings.
- Query incomplete biopsy requests before booking. Keep biopsy reports
  from inferring a benign result when margins are missing or a specimen
  is inconclusive. Preserve raised findings on inadequate specimens.
- Handle null or missing text when grading saved biopsy and ambulatory
  blood pressure reports.

- Attribute severe clinic readings correctly and preserve raised partial
  home readings. Withhold normal ambulatory results for inadequate
  recordings, even when an impression is entered. Correct the description
  of the example alert and show repeat monitoring for inconclusive studies.
- Treat omitted and null imported substance use answers as unanswered.

- Withhold routine FIT recall and routine paediatric escalation when
  required answers are missing. Retain raised findings without conflicting
  routine advice. Ask about current suicidal thoughts independently of
  history before assigning a low combined substance use result.

- Withhold routine eye-screening recall when either ungradable marker is
  unanswered. Show the incomplete result in HTML, Svelte and PDF.

- Withhold a reassuring donor grade when a required date is invalid or
  recipient matching has started and compatibility results are incomplete.
  Preserve provisional advice alongside an assessor override. Remove the
  uncalculated numeric donor index from generated FHIR examples.
- Keep incomplete newborn screens from showing a satisfactory outcome.
  Preserve referrals even when the same component lacks observations.
- Clear submitted HTML reports and previews when answers change. Recalculate
  OKR grades from current answers for PDF and clipboard exports.
- Detect differences in coded actions and interpretations between engines.
  Fail structural checks on setup errors and reject empty tutorial checks.
  Reject invalid blank-assessment selections and unexpected engine failures.
  Report stale or unreadable Axum documentation as a failure in CI.

### Added

- Check 353 individual missing answers in 22 forms on both stacks and
  include Node command headers in the generated tool reference.
- Check report invalidation in the HTML browser suite and assert flag IDs
  and priorities in both engines for five assessments.

## [3.0.4] - 2026-12-27

### Fixed

- Invalidate edited Apgar reports and isolate saved Svelte answers by record.
  Restore older names from drafts and imports in 143 forms on both front ends.
- Identify sample dashboards and keep empty responses empty on connected
  dashboards. Assemble linked forms before uploading the Pages site.
- Check rendered grades, flags, validation refusals and downloads in browser
  tests. Fail incomplete verification runs and keep UI controllers out
  of scoring coverage and mutation tests.

### Changed

- Share draft handling across result stores and document recovery, benchmark
  scope and verification. Pin the Svelte MCP tool to 0.1.31 and update
  the standalone tracker tests to Playwright 1.66.1.
- Update Inter and JetBrains Mono to 6.0.1. Refresh async-trait, axa, axa-test
  and redis across 383 Rust lockfiles. Bump the three publishable workplace
  example crates to 0.1.4.

## [3.0.3] - 2026-12-26

### Changed

- **The Lily Design System version files are pinned to `f8ece25ced`** (no component or theme stylesheet changes from `c81634e021`).
- **Cooldown-held dependencies are current** across every stack: `@lilydesignsystem/svelte-data-grid 0.12.2` across all 383 Svelte forms, `@fontsource/inter 6.0.0` and `@fontsource/jetbrains-mono 6.0.0` on the public site, `minimumReleaseAgeExclude` entries in `pnpm-workspace.yaml` for packages inside pnpm's 24-hour cutoff (`@lilydesignsystem/svelte-data-grid@0.12.2`, `@lilydesignsystem/svelte-time-zone-picker@0.4.1`, `fast-deep-equal@3.1.5`, and `minimatch@11.0.27`), and uniform cooldown-skipped `Cargo.lock` updates (`serde-saphyr 3.2.0`, `proc-macro-error3 3.2.0`, `async-trait 0.1.94`, `proc-macro2 1.0.112`) across all 383 Axum crates. TypeScript stays at `6.0.3`.
- **The three example crates on crates.io** (`neurodiversity-adjustment-request-axum-crate`, `neurodiversity-adjustment-response-axum-crate`, and `neurodiversity-adjustment-review-axum-crate`) are bumped to `0.1.3`.
- Recorded the remaining second-pass 2026-12-25 audit backlog (B10, B11, B14, B15 settings/domain, and coded-advice parity keys) and Dependabot PR #109 resolution in `tasks.md`.

## [3.0.2] - 2026-12-26

### Changed

- **The Lily Design System specs and all 74 theme stylesheets are pinned to `c81634e021`** across the HTML forms, the Svelte forms, and the public site.
- **Dependencies are current** across every stack: `@lilydesignsystem/svelte-headless 0.24.0`, `@lilydesignsystem/svelte-record-editor 0.4.0`, `@lilydesignsystem/svelte-data-grid 0.12.1`, `@lilydesignsystem/html-headless 0.19.0`, `vite 8.4.6`, `taiki-e/install-action v2.91.10`, and refreshed MSRV `1.99`-compatible `Cargo.lock` dependencies (`thiserror 2.0.24`, `cc 1.16.0`, `croner 5.1.2`, `proc-macro2 1.0.109`, `rustix 1.1.7`) across all 383 Axum crates. TypeScript stays at `6.0.3` across the site and fleet, and `.github/dependabot.yml` now ignores TypeScript `>= 7.0.0`.
- **The three example crates on crates.io** (`neurodiversity-adjustment-request-axum-crate`, `neurodiversity-adjustment-response-axum-crate`, and `neurodiversity-adjustment-review-axum-crate`) are bumped to `0.1.2`.

## [3.0.1] - 2026-12-26

This release includes corrections from the second pass of the 25 December audit (archived in git history at `docs/audits/2026-12-25.md`). These examples have not been clinically validated. See [Questions for clinical review](docs/clinical-review.md).

### Added

- **A browser test that answers every question of every HTML form** (`bin/test-e2e --html`, `e2e/tests/html-answers.spec.ts`). Each answer must stay on screen, come back after a reload, and reach the report, and repeated records must each appear rather than match a single occurrence (`e2e/lib/answers.ts`).
- **Two fleet maintenance and drift tools**: `bin/html-error-message-contrast-fix` and `bin/axum-axa-0-31`.

### Changed

- **Dependencies are current across the Rust back ends**: `axa 0.31`, `axa-test 0.22`, Rust `1.101.0` in `rust-toolchain.toml`, and MSRV `1.99` across all 383 Axum crates ([`spec/rust-msrv-n-minus-2/`](spec/rust-msrv-n-minus-2/index.md)). Unused `BSD-2-Clause` and `MPL-2.0` entries were removed from `deny.toml` (`bin/generate-axum-deny-config.py`).
- **The three example crates on crates.io** (`neurodiversity-adjustment-request-axum-crate`, `neurodiversity-adjustment-response-axum-crate`, and `neurodiversity-adjustment-review-axum-crate`) are bumped to `0.1.1`.

### Fixed

- **Every HTML form submits when its visible required questions are answered** (audit B9 and B12). `validateForm()` across 279 HTML forms and `e2e/verify-personas.mjs` now select only visible `input`, `select`, and `textarea` controls carrying `data-required`, ignoring non-control labels or legends and hidden conditional sections.
- **Every HTML form keeps and redraws its answers** across reloads and reports, including 12 section-redraw helpers (`js/draw-sections.js`).
- **Warning, error, banner, and step-pill text in the HTML forms meets WCAG AA 4.5:1 contrast** (`--color-warning: #8a6300`, solid report-banner subtext, and explicit light surface fallbacks), and `e2e/tests/svelte-record-list.spec.ts` waits for dialog animations to settle before running contrast checks.
- **Removed the stray `.claude/worktrees/icvp-build` gitlink entry** from the index (audit B15).

## [3.0.0] - 2026-12-25

**Breaking change.** Update name fields in API clients and saved drafts before
upgrading. See the [migration details](spec/person-names/index.md).

This release includes corrections from the 22 December and 25 December audits
(archived in git history under `docs/audits/`). These examples have not been
clinically validated. See [Questions for clinical review](docs/clinical-review.md).

### Added

- **A notice on every page and PDF**: example only, not for clinical use.
- **Five checks, run in CI.** `bin/test-engine-parity` compares each form's HTML and
  Svelte engines. `bin/test-blank-assessment` fails a form that reassures when nothing
  is answered. `bin/test-flag-priority` and `bin/test-engine-sql-values` compare the
  engines with the SQL. `bin/clinical-use-notice --check` looks for the notice.
- **Two more checks, run in CI.** `bin/test-engine-coverage` measures how many lines of
  each form's two engines its personas run (83.7% HTML, 86.8% Svelte on average), and no
  form may fall. `bin/given-family-names` checks the name rule below.
- **Three example crates on crates.io**: the neurodiversity-adjustment request, response
  and review back ends. They are workplace forms, not clinical ones.
- **A browser test that answers every question of every Svelte form**
  (`bin/test-e2e --svelte`). Each answer must show, come back after a reload, and reach
  the report. `bin/test-form-namespacing` now also follows each form's own links.
- CI also runs 32 drift checks it did not run before, ShellCheck, and a nightly job in
  a real browser.

### Changed

- **Allergies, medicines and other small records are edited one at a time**, in Lily's
  record editor, in 44 Svelte forms (84 lists). Each value now has a label, and a record
  needs at least a name. They were rows of boxes named only by their placeholders.
- **The Svelte forms import Lily's own components** in place of 2,173 local copies, and
  long notes no longer hide in a small box: each text area grows with its text.
- **Every Svelte form keeps what is typed.** The three neurodiversity-adjustment forms and
  the cardiology response ignored every answer and could not be submitted. In 41 forms an
  answer given after "Start over" was lost. The medical operation note, the OKR tracker and the health-and-care
  power of attorney lost the draft on reload. The financial power of attorney froze.
- **Lists no longer crash when two entries are the same**, in 57 places.
- **Radio buttons and tick boxes in 16 Svelte forms no longer lie over each other.**
- **An age typed over the calculated one is kept** in the obstetrics and sundowner forms.
- **Links that led nowhere** in the cardiology, MRI and Cymraeg speaking forms.
- **Error, success and hint text in the Svelte forms can be read.** Errors were in a pale
  fill colour at 2.9:1 contrast, where WCAG AA asks for 4.5:1; they now use the text colours
  Lily's themes give.
- **Every rating in the sundowner syndrome form can be changed without an error.** 65 of
  its 70 drop-down lists raised one in the browser.
- The other treatments in the advance decision, and four more lists, have names a screen
  reader can read.
- The Lily specs and themes are pinned to `228e155d6a`.
- **Dependencies are current**, among them svelte 5.63, SvelteKit 3.7, vite 8.4.5, axa
  0.27.1, tokio 1.55 and the Lily pickers. PickerBar 0.13 takes `messages`, not `labels`
  (`bin/svelte-lily-picker-bar-0-13`). TypeScript stays at 6, and axa 0.28 waits for the
  release-age cooldown.
- **A form with missing answers no longer gives a reassuring result.** The score or band
  is withheld and shown as "Incomplete", and a flag names what is missing. A high result
  that no missing answer can lower still shows, as "At least".
- **Scores corrected to the published method**, among them Framingham, PREVENT,
  SCORE2-Diabetes, REBA, UKMEC, NEWS2 Scale 2, PSQI, SNOT-22, the Oxford hip and knee
  scores, the Manchester score and Waterlow. Where no published method could be
  confirmed, the score is withheld or labelled as the form's own.
- **Breaking: names are given name and family name, not first name and last name**, in
  every layer of the 145 forms that ask for both ([`spec/person-names/`](spec/person-names/index.md)).
  Their APIs take `givenName` and `familyName` instead of `name`, `firstName` or
  `lastName`. Each crate has a migration, which moves a stored single name to
  `family_name` whole, because no rule can divide it. Drafts and exports made before this
  lose the name when opened. Forms that ask for one full name are unchanged.
- **Cardiac stress test**: a positive test with no recorded finding is graded by its Duke
  score, with a follow-up and a flag. It used to say both "abnormal" and "no follow-up".
- **QRISK3**: two forms no longer give a percentage or statin advice from invented
  weights. They collect the inputs and link to the official calculator.
- Flag priority `urgent` is now `critical` or `high`, as each form's SQL allows.
- Mutation scores were recorded again: 58.5% over 380 forms, from 52.6% over 357. 176
  new personas cover the rules and limits of the 18 engines whose score fell when they
  were corrected. Two still score lower than before, because their changes are mostly
  table cells and item numbers: `ergonomic-assessment` (its REBA tables match the
  documented ones in all 240 cells) and `agile-consulting-scorecard-for-hiring-help`.
- CI actions are pinned to commit hashes, and Rust builds use `--locked`.

### Fixed

- Reopening a Svelte form for editing clears the previous grade. The vaccination
  checklist report and PDF use the current answers and flag missing responses.
- A blood report retains the HbA1c finding when eGFR is also recorded.
- PDF downloads can retry after a script fails to load.
- Importing a code of conduct or research and planning privacy notice preserves
  the original signature date in the form and its CSV and TSV exports.
- The engine checks detect missing result fields and invalid coverage measurements.
  The website now lists 2,085 worked examples across 380 forms.
- "Start over" in `united-kingdom-marriage-certificate-application` crashed and left the
  answers on screen.
- Blank test-result pages showed a hidden "critical finding" alert.
- Checkbox and radio labels spilled over the next field in 71 forms.
- Back-end specs and guides described a one-table design, routes and scoring engines that
  the crates do not have. `generate-axum-agents.py` now corrects them and checks for them.
- FHIR samples no longer say that a record is deleted, or hold values the persona does
  not have.
- The site's deployment left out `/.well-known/security.txt`.
- The stored Lily snapshots now match the pinned Lily commit.

## [2.1.0] - 2026-12-20

Minor release adding site search, Schema.org JSON-LD markup, seven new Lily
reference themes, fleet-wide dependency updates, and the `tikv-jemalloc-ctl`
allocator switch.

### Added

- **Per-locale static search index and `/search/` route on
  `formexamples.github.io`.** `scripts/generate-search-index.ts` emits
  `static/search/index.<locale>.json` plus `static/search/manifest.json`
  during `prebuild`/`predev`/`precheck` (402 entries for `en`), wired to
  Lily's `PickerBar` search control in `Header.svelte` and listed in
  `sitemap.xml`. The `/search/` page accepts both `?q=` and Lily
  `SearchPicker`'s bare `?query` format.
- **Schema.org JSON-LD entity and FAQ markup.** `src/lib/seo/jsonld.ts`
  emits an `@graph` (`Organization`, `WebSite` with `SearchAction`,
  `SoftwareSourceCode`) on every page and a `FAQPage` verifying official
  project facts on the homepage.
- **Seven new Lily reference themes.** `argentina-poncho`,
  `australia-health-design-system`, `australia-new-south-wales-design-system`,
  `australia-queensland-government-design-system`, `italy-designers-italia`,
  `united-arab-emirates-aegov-design-system`, and `united-nations` (74 total
  across every HTML front end, every Svelte front end, and the site).
- **Per-form clinical promotion checklist (`P1-08`)** in `tasks.md`,
  re-verified against `docs/audits/gpt-6-2-astra-high.md` before deleting
  the re-introduced audit file.

### Changed

- **Re-pinned Lily Design System to `91880e7f9f`** (`forms/lily-spec/`,
  `forms/lily-svelte-spec/`, `forms/lily-version.md`,
  `forms/lily-svelte-version.md`) and re-synced all 74 theme stylesheets.
- **Fleet-wide dependency updates (2026-12-20).** Svelte front ends (383),
  root, `e2e`, and `formexamples.github.io`: `@lilydesignsystem/svelte-headless`
  `0.23.0`, `@lilydesignsystem/svelte-data-grid` `0.12.0` (migrating all 339
  `<DataGrid` dashboard pages from `labels=` to `messages=` via updated
  `bin/svelte-lily-data-grid`), `@lilydesignsystem/themes` `0.16.0`, `sv`
  `1.11.0`, `syncpack` `15.6.0`, `@playwright/test` `1.66.1` (TypeScript held
  at `6.x` for `typescript-eslint`). Axum crates (383): `Cargo.lock` refreshed
  with `cargo update`.
- **`tikv-jemalloc-ctl` + `tikv-jemallocator` `0.8` for `musl` builds.**
  Replaced the six remaining Loco-era `mimalloc::MiMalloc` references (which
  lacked a `Cargo.toml` dependency) with target-scoped
  `[target.'cfg(target_env = "musl")'.dependencies]`.
- **Harmonized top-level docs, LLMs, and skills.** Trimmed `AGENTS.md` to
  34.9 KB (`< 40 KB`), removed retired per-form `CLAUDE.md` tree lines,
  updated stale counts to `383`, redirected root `lily-*-version.md` files
  to `forms/`, and replaced misleading `"validated scoring or grading engine"`
  wording with `"deterministic scoring or grading engine"` across top-level
  docs, site copy, `llms.txt`/`llms.json`, and `form-examples-skill/SKILL.md`.

### Fixed

- **`bin/lily-svelte-status`** now recognizes `@lilydesignsystem/svelte-headless`
  imports (`PASS 383`, `PARTIAL 0`, `TODO 0`, `EMPTY 0`).
- **`bin/test-axum-project`** fixed its `clippy::pedantic` grep and undefined
  helper call, bans `mimalloc`, and checks `tikv_jemalloc_ctl` /
  `tikv_jemallocator::Jemalloc` when `#[global_allocator]` is present.

## [2.0.0] - 2026-12-17

The first release since 1.0.0. Major, because the HTTP surface of every Axum crate
moved (routes under `/api/<slug>/`, cursor paging, RFC 9457 problems) and the
licence changed.

### Added

- **Lily's own `Field` in every Svelte front end.** svelte-headless 0.19's `Field`
  has class hooks of its own (`field-label`, `field-description`, `field-error`), so
  the local `src/lib/components/ui/Field.svelte` in each of the 383 front ends is gone
  and every form imports `@lilydesignsystem/svelte-headless/Field`, the per-component
  subpath export. 795 fields with a hint now give their control `aria-describedby`,
  so a screen reader reads the hint with the field. `bin/svelte-lily-headless-0-19`
  made the move; its `--check` keeps it.
- **Four more themes.** Light and Dark High-Contrast (WCAG 2.2 AAA) and NHS Wales
  DHCW Light and Dark, in every front end and on the site: 67 in all. Lily is pinned
  at `0947fc5871`.
- **Every SQL table now has an HTTP route.** 182 tables, including the grades of 23
  forms, could not be reached over HTTP, and most existed only in `sql/`. Each gained
  what it lacked of a migration, a model, and routes, and
  `bin/axum-entity-routes --check` keeps it so.
- **A request limit per client.** Every Axum crate allows a client 600 requests a
  minute, then answers `429` with `Retry-After`, through `axa-ratelimit`. Health probes
  are never limited. Behind a proxy, set `TRUSTED_PROXIES`. `openapi.yaml` publishes the
  `429` on every operation. See ADR-11.
- **The database enforces the CHECK constraints in `sql/`.** No crate's migrations had
  them, so any value was stored: `"sex": "banana"` answered 200. Each crate now migrates
  its 7,781 CHECKs, `NOT VALID` so that existing rows still migrate, and 684 fixture
  and test values that broke them were given allowed ones. A value a CHECK does not
  list now answers `422` `unprocessable_entity`, through axa 0.6.2. The `VARCHAR(n)`
  lengths, lost the same way, are back as 11,838 `char_length` checks, and 157 fixture
  and test values were cut to fit. A crate also gains
  `build.rs`, so that a new migration reaches the next build. See ADR-12.
- **Every route a crate serves is in its OpenAPI document.** Hand-written routes
  (the dashboards, `submit` and `result`, `inpatient-clinical-note`'s grading, the
  ADR register) are documented in `openapi/hand/routes.yaml`, which the combined
  generator merges, and `generate-openapi-combined.py --check` now fails on a route
  that is served but not documented, or documented but not served. Each document also
  describes `GET /api/openapi.yaml` and `PUT`.

### Changed

- **Every dependency at its latest version (2026-12-17).** Axum crates: axa 0.27,
  axa-test 0.18, jiff 1.1 and jiff-sqlx 1.0 (jiff 1 renames `to_zoned` to
  `to_zoned_datetime`), serde-saphyr 3. Svelte front ends: Lily svelte-headless 0.19,
  picker-bar 0.12, theme-picker 0.6.1, the locale and text-size pickers 0.4,
  adapter-auto 10. TypeScript stays on 6: typescript-eslint 8.76 supports below 6.1.
  The version gates `axum-axa-0-26`, `svelte-lily-headless-0-11` and
  `svelte-lily-theme-picker-0-4` accept a later version.
- **A field's error no longer interrupts a screen reader as it appears.** Lily's
  `Field` renders it without `role="alert"`; the error summary announces on submit.
- **Licence: CC-BY-SA-4.0 OR OGL-UK-3.0**, was CC-BY-NC-SA-4.0 OR OGL-UK-3.0. The non-commercial condition is dropped; `spec/licenses/`, `LICENSE.md`, `LICENSES/cc-by-sa-4.0/`, `CITATION.cff` and the docs changed together.
- **Post-quantum key exchange to PostgreSQL.** Every Axum crate is on axa 0.26 with its `post-quantum-cryptography` feature and sqlx `tls-rustls-aws-lc-rs`, so TLS to the database offers the hybrid `X25519MLKEM768` first; `ring` is no longer built and `deny.toml` bans it. `bin/axum-axa-0-26` made the move; `bin/test-crypto-inventory` fails on a cryptographic crate missing from `docs/post-quantum-cryptography.md`, which also says what a deployer must set (`ssl_groups`). Per `spec/post-quantum-cryptography/`.
- **PostgreSQL 19.** CI services, the per-crate CI templates and the docs move from PostgreSQL 18 to 19. Every form's migrations apply on 19.0.
- **One integration-test binary per Axum crate.** `tests/main.rs` declares every test module and `Cargo.toml` sets `autotests = false`, so each crate links its tests once; `bin/axum-tests-main --check` keeps it so. Five crates whose tests had run as separate binaries gained `#[serial]` where they share the database.
- **`make ci-minimum-supported-rust-version`, `make test-benchmarks`, `make test-coverage`.** The MSRV script is `bin/make-ci-minimum-supported-rust-version` (the Makefile named a file that did not exist); `bin/test-benchmarks` adds criterion benches of the five Rust scoring engines to `bin/benchmark-engines`; `bin/test-coverage` runs cargo-llvm-cov per crate. `rust-toolchain.toml` pins 1.100.1 with clippy, llvm-tools and rustfmt.

- **MSRV raised to 1.98** (current stable 1.100 minus two) in all 360 Axum crates, the CI `msrv` job, and the docs, with `bin/axum-msrv-set --msrv 1.98 --all`. The Rust toolchain is pinned to 1.100.0 in `rust-toolchain.toml`. `bin/axum-mutants-profile` now also gives every crate a lighter `[profile.dev]` (line-table debug information, none for dependencies), and `make test-minimum-supported-rust-version` checks and tests on 1.98 and 1.99 (not run end to end: it takes hours). Only one crate (`glasgow-coma-scale`) was checked with `cargo +1.98 check --all-targets`; the CI `msrv` job checks the rest.

- **axa 0.12.** Every Axum crate moved from 0.11, with `bin/axum-axa-0-12`. For a
  Postgres service 0.12 only renames: the `sqlx` feature is `postgres-sqlx`,
  `axa::sqlx` is `axa::postgres_sqlx`, and axa-test is 0.3. Only the axa crates
  moved in each `Cargo.lock`. The 0.6, 0.7 and 0.11 checks accept the new names.

- **axa 0.11.** Every Axum crate moved from 0.10, with `bin/axum-axa-0-11`; axa-test
  is 0.2. The crates read `DB_URL`, not `DATABASE_URL`, and production refuses to
  boot without it, so CI, `bin/generate-api-transcripts`, the crates' CI files and
  the docs use `DB_URL`. Health is `/_health/live`, `/_health/ready` and
  `/_health/startup`; `/_ping`, `/_health` and `/_readiness` answer 404, so each
  readiness test and the Playwright sweep moved. With no code change, a database
  that cannot serve now answers 503 with `Retry-After`, and every response carries
  cross-origin and permissions-policy headers. Before deploying, set `DB_URL` and
  move probes. The setup docs connect as `postgres`, not the old `loco` role.

- **axa 0.10.** Every Axum crate moved from 0.9.1, with `bin/axum-axa-0-10`. The
  `testing` feature became its own crate, so the dev-dependency is `axa-test = "0.1"`
  and tests import `axa_test::prelude`; `axa::prelude` no longer brings in
  `boot_test`, `request` and `TestServer`, so the files that used it import both.
  Only the axa crates moved in each `Cargo.lock`. The 13 renamed subcrates
  (`axa-worker` is now `axa-postgres-job-queue`) are not direct dependencies here.
  The older axa checks accept a later axa.

- **Dependencies, 2026-11-09.** Every Axum crate moves to `validator` 0.21 and
  `serial_test` 4, and its lock to the latest compatible versions. Every Svelte
  front-end moves to Lily `svelte-headless` 0.8 and pickers 0.3 (picker bar 0.5),
  SvelteKit 3.1.1, Svelte 5.57.3, Vite 8.3.6 and the other patch releases. The
  GitHub Pages site takes the same, and `e2e/` Playwright 1.65. TypeScript stays at
  6: SvelteKit cannot yet load TypeScript 7.
- **The site counts its forms.** The home page and tagline read the count from the
  generated form list (360), so they cannot go stale again.
- **Loco-era names and defaults in `bin/`.** `bin/test-sql-apply` connects as
  `postgres` by default, as CI does (the documented recipe connected as a `loco`
  role that `initdb -U postgres` never creates), and helper and log names say Axum.
- **axa 0.9.** Every Axum crate moved from 0.7 through 0.8, with `bin/axum-axa-0-8`
  and `bin/axum-axa-0-9`. Each bumps the axa line and updates only the axa crates in
  each `Cargo.lock`: `axa` 0.9, `axa-cursor-pagination` 0.1.1 and `axa-worker` 0.2.
  What 0.8 and 0.9 break is unused here: the `outbox` feature, offset paging (every list
  already pages by cursor), idempotency's `lease`, and the queue's `cancel` and
  `retry`. `Queue::connect` makes the new insert-only `axa_job_acts` table itself. A
  cursor issued under 0.7 still reads. No source changed.
- **Lists page by signed cursor, with no total.** Every Axum crate is on axa 0.7, and
  every list now takes `?limit=` and an opaque `?cursor=` instead of `?offset=`, and
  links the next page with `Link: rel="next"`. `x-total-count`, `x-limit` and
  `x-offset` are gone. A cursor is signed with `CURSOR_KEY`, which a production-like
  environment requires, so a caller cannot forge one or carry it to another filter. A
  bad cursor, or a limit over 1000, answers `422` instead of being clamped.
  `openapi.yaml` publishes all of this. `bin/axum-axa-0-7` and
  `bin/axum-cursor-pagination` made the move, and their `--check`s keep it. See ADR-13.
- **axa 0.6.** Every Axum crate moved from 0.5, and `axa` now writes every error as an
  RFC 9457 problem, so `support/problem.rs` and `support/paging.rs` are gone. A
  duplicate or a missing reference answers `409` rather than `500`, an extractor's
  refusal says what was wrong, and problems carry a `code`. `openapi.yaml` publishes
  all of this. See ADR-10.
- **`DELETE` is a true soft delete.** It marks the row and whatever cascades from it,
  reads and updates skip marked rows, and uniqueness covers live rows only.
  `deleted_at` left every request and response. See ADR-9.

- **Every error is now RFC 9457 `application/problem+json`** in every form's back-end,
  through `axa-problem`: `axa::Error`, extractor refusals, unknown routes, panics, and
  timeouts. A client reading `error` or `description` must move to `title` and `detail`.
  `openapi.yaml` publishes the `Problem` schema. See ADR-8.
- **`axa` 0.5 in every form's back-end**, up from 0.3. The pool now lives in
  `AppContext::db`, `/_readiness` asks it directly, and `--help` describes the form.
- **`openapi.yaml` now describes the real API.** Paths carry `/api` and the crates'
  snake_case names, and creates and deletes answer `200`, as they always did. The
  combined document a crate serves lists only routes it has, so a table with no
  controller has a per-entity file and no entry there.
- **`db down`, `db reset`, and `db truncate` now need `AXA_DESTROY_DATA=true`**, and
  only run in development or test.
- **The auth scaffold is gone from every form's back-end**: the nine `/api/auth`
  routes, the `users` table, mail, and password hashing. Nothing used them, and no
  form route required them. See ADR-7. A database migrated since the Axum move needs
  `db reset`.
- **List routes are paged** with `axa-pagination`, at the limits `openapi.yaml`
  already published: `limit` 100 by default and 1000 at most. `offset` stops at
  100000, and answers report `x-total-count`, `x-limit`, and `x-offset`. A list now
  returns its first 100 rows unless asked for more.
- **`axa` 0.3 in every form's back-end.** `start` now goes through `server::run`,
  `check` prints the effective settings, and `/_readiness` answers 503 when the
  database stops answering, which it did not check before.
- **The local database role is now `postgres`, not `loco`,** following axa's
  default URL `postgres://postgres:postgres@localhost:5432/<form>_<env>`. An existing
  local setup needs that role, or `DATABASE_URL` set. Setup scripts and CI follow.
- **`serde-saphyr` replaces `serde_yaml` for fixtures**, which removes the
  unmaintained `unsafe-libyaml`. Both parsers read all 2,559 fixture files the same.
- **`deny.toml` accepts no advisories.** `RUSTSEC-2023-0071` left with jsonwebtoken.
- **Unused dependencies removed:** `opentelemetry`, `opentelemetry_sdk`,
  `opentelemetry-otlp`, `tracing-opentelemetry`, `axum-prometheus`, `regex`, `rstest`,
  and `tracing-subscriber`. The crates never exported metrics or traces, and
  `arc42/07` no longer says they do.
- **`db truncate` now empties the form's tables**, where it only emptied `users`.

### Fixed

- **Theme names in the Svelte picker.** Each front end passed a title-cased label for
  every theme, which replaced Lily's own: "IBM Carbon" showed as "Ibm Carbon". Now
  only this repo's "UK · …" and "US · …" names are passed
  (`bin/svelte-lily-picker-bar-0-12`).
- **Four hints in the financial-decisions lasting power of attorney never showed.**
  They were passed as `hint=`, which the local `Field` dropped; they are `description=`.
- **Every `sql/` column is in its crate, under its `sql/` name.** The scaffold left 27
  columns out of 4 crates, so the API dropped what the forms collected:
  outpatient-outcome's 24 EQ-5D-5L and PROMIS answers and scores, the NEWS2 and
  satisfaction score breakdowns, and the fit note's link to the note it duplicates.
  Each crate now migrates them, with their `sql/` CHECKs `NOT VALID`, and takes them
  as optional fields, so a client that leaves them out still works. 14 foreign keys
  in 14 crates were named after their parent table and now carry their `sql/` name
  (patient-intake's `assessmentMedicationId` is `medicationsId`), which the served
  `openapi.yaml` already documented. heart-health-check's additional flags now belong
  to a grade, as in `sql/`, rather than straight to the assessment: each stored flag
  moves to its assessment's grade, and an assessment flagged before it was graded
  gets a draft grade. `bin/axum-sql-columns --check` keeps the crates in step.
- **A JSONB list is an array in OpenAPI.** The generator called every JSONB column an
  object, so encounter-satisfaction's `domainScores` and return-to-work's
  `phasedReturnScheduleJson`, which `sql/` defaults to `'[]'`, were documented wrongly;
  return-to-work's seed also stored `{}` there and now stores `[]`.

- The served OpenAPI documents named every property in snake_case and typed every
  column as non-null, where the crates send camelCase and `null`. They now match
  what is sent, checked against live responses from every crate. Seven crates serve
  a table under another path than the document gave (`/api/people`, `/api/respect`,
  `…prophylaxes`, `…thromboses`, two `…criteria`, and a kebab-case path); the
  document now gives the served path.
- `architecture-decision-record` created a record at `POST
  /architecture_decision_records`, which answered a redirect to a route that did
  not exist. It is `POST /api/adrs`, answering the stored row, and the crate now
  serves `GET /api/openapi.yaml` like every other.
- `bin/generate-api-transcripts` and the patient request tests posted values longer
  than their columns allow, such as `"Test preferredLanguageAsIso6391"` for a
  two-letter code. They post realistic codes (`en`, `GBR`), cut to the column's length.
- The `neurodiversity-adjustment-request` engine's most urgent timeframe was 54
  characters, where `sql/` allowed 50. The column is now `VARCHAR(100)`.
- `inpatient-clinical-note` sent its five decimal fields as strings, unlike every other
  crate and its OpenAPI document. They are numbers.
- The `inpatient-clinical-note` grading tests recorded a consent status of
  `capacitous-consent`, which neither `sql/` nor either front-end offers. They use
  `consented`.
- `task seed` loaded fixtures in production. It now runs only in development and test.
- The `neurodiversity-adjustment-request` dashboard showed one arbitrary grade against
  every request, because its lookup did not name the request. Each request now shows its
  own grade, or none.
- Five hand-written back-ends (`cardiology-request`, `cardiology-response`, and the
  three `neurodiversity-adjustment-*`) wrapped lists in `{items, total}`, where
  `openapi.yaml` documents a bare array. Their lists and dashboards now answer the
  array, page with `?limit=` and `?offset=`, and report the true total in
  `x-total-count`. A dashboard used to take up to any `limit`, with 500 by default.
- `bin/generate-api-transcripts` still drove Loco, so it could not run. It now uses the
  axa command line, and `--check` ignores ids and timestamps. Every transcript was
  recorded again, with UUID ids.
- **`db down` and `db truncate` are refused in production**, like `db reset`. They
  had no guard.
- **Loco and SeaORM replaced by plain Axum, `axa`, and sqlx** in every form's
  back-end, and `back-end-with-loco` renamed to `back-end-with-axum`. Migrations
  are now plain `.up.sql` and `.down.sql` files, settings come from the
  environment (`config/*.yaml` is gone), and paging, model errors, and seeding live
  in an identical `support/` module per crate. The generated schema matches the
  old one exactly in all 360 forms. See ADR-6 in `arc42/`.
- **MSRV raised to 1.97**, which `axa` requires.
- **`/api/auth`, mail, and seeding** keep their behaviour, with these differences
  on purpose: production requires `JWT_SECRET` and `DATABASE_URL`, CORS is off in
  production until `CORS_ALLOWED_ORIGINS` lists origins, and outside production
  mail is logged unless `SMTP_ENABLE` is set.

### Removed

- The `bin/loco-*` one-shot refactors and drift checks that only applied to Loco,
  including `loco-migration-defaults` and `loco-migration-nullability`.
- `examples/playground.rs` and each crate's `migration/` and `config/`.

### Changed

- **Applied `spec/lily-design-system-svelte-with-picker-bar/` fleet-wide:
  Lily default theme order, Lily default text-size scale, retired
  `DateTimePicker`.** New tool `bin/svelte-lily-picker-defaults
  --check|--apply`. `ThemePicker`'s theme catalogue is now sourced from
  `@lilydesignsystem/svelte-picker-bar`'s own `DEFAULT_THEMES` instead of
  a hand-maintained local list — a real fix: every form's list sorted the
  UK/US public-sector themes alphabetically among the rest rather than at
  the very end, as the spec (and `DEFAULT_THEMES` itself) requires.
  `TextSizePicker`'s size catalogue is now the real Lily default
  seven-step scale (`largest`/`larger`/`large`/`normal`/`small`/`smaller`/
  `smallest`, `DEFAULT_TEXT_SIZE = "normal"`), replacing every form's
  hand-maintained, non-default four-value list (`small`/`medium`/`large`/
  `x-large`). `DateTimePicker.svelte` deleted fleet-wide (356/356 forms
  had it vendored, 0/356 ever wired it into a route/layout/step) —
  retires `bin/svelte-date-time-picker-vendor`. Also applied to
  `formexamples.github.io/`, which additionally moved off its own two
  application-specific custom themes (`light`/`dark`) onto the full
  45-theme Lily catalogue, and onto `PickerBar` itself (previously three
  separate controls with no `LocalePicker`; now carries a genuine,
  single-entry `en` locale catalogue rather than omitting the control,
  since `PickerBar` requires a non-empty `locales` list). Verified with
  the same full `pnpm install`/`svelte-check`/`vite build` fleet sweep as
  the earlier migrations, plus live Playwright checks of theme order,
  text-size options, and the docs site's header.

- **Every `front-end-with-svelte/` moved off vendored Lily Svelte
  components onto the real, published `@lilydesignsystem/svelte-*` pnpm
  packages, fleet-wide (356/356 forms).** Reverses the "consumed as a
  specification, no runtime dependency" model this repo had followed
  since the Svelte stack was introduced: `@lilydesignsystem/svelte-headless`
  is now a real `package.json` dependency, and every local
  `src/lib/components/ui/<Name>.svelte` that faithfully mirrored a
  headless-catalogue component (verified against the actual published
  package, not just by name) was deleted in favour of
  `import { Name } from "@lilydesignsystem/svelte-headless"` — typically
  15-21 of the ~26 candidate components per form; the rest stay vendored
  for real, documented reasons (`Form.svelte`'s `novalidate`,
  `NumberInput.svelte`'s `null`-not-`undefined` default,
  `Field.svelte`/`Fieldset.svelte`'s extra CSS class hooks). The four
  header pickers (`ThemePicker`/`LocalePicker`/`TextSizePicker`/
  `SharePicker`) are pnpm dependencies too, and are consolidated behind a
  single new `<PickerBar>` component in 355/356 forms — the one
  exception, `medical-language-speaking-assessment-for-cymraeg`, drives
  the pickers through its own i18n store and keeps four separate tags
  (now importing from the real packages rather than a vendored copy).
  `SharePicker` gained six destinations via a new vendored
  `share-targets.ts` per form — copy link, email, LinkedIn, Reddit,
  Bluesky, Mastodon (mastodonshare.com) — replacing the previous
  copy-link-only policy. New tool: `bin/svelte-lily-pnpm-migrate
  --check|--apply`. Verified with a full `pnpm install` + `svelte-check`
  + `vite build` sweep across all 356 forms (8-way parallel), not just a
  sample. Retires `bin/svelte-helpers-picker-rename` (superseded, now a
  no-op) and trims `bin/test-vendored-uniformity`'s byte-identity check
  to just the still-vendored `DateTimePicker.svelte`.
- **The six packages above moved to the `@lilydesignsystem` npm scope**
  the day after landing (`lily-design-system-svelte-*` → `@lilydesignsystem/
  svelte-*`), matching upstream's own package move; confirmed
  content-identical before renaming — a pure package-name change, not a
  behavioural one. New tool: `bin/svelte-lily-scope-rename
  --check|--apply`. Also applied to `formexamples.github.io/`'s own,
  separate npm dependency on three of the six packages (its Lily theming
  refactor, recorded further down this file).
  - Found and fixed a real, latent bug this rename exposed: a third-party
    data grid dependency shipped a component with a stray import of
    `lily-design-system-svelte-headless`, which only resolved because our own
    unrelated dependency had that name. Fixed fleet-wide with a
    `pnpm.overrides` pin to the upstream fix.

### Security

- **Cleared all 713 open Dependabot alerts fleet-wide (2 high, 711
  medium) across every `front-end-with-svelte/pnpm-lock.yaml`.** GitHub
  had been reporting these on every push; the backlog review widened to
  check it directly rather than keep ignoring the warning.
  - **711 medium (`vitest` + `@vitest/mocker`, GHSA-82fw-gwwq-j7x9 /
    CVE-2026-84373 — a path-traversal file read via a redirect mock,
    reachable only through the Vite dev server's unauthenticated HMR
    socket, not Vitest's own token-authenticated browser-mode RPC):
    355/356 forms fixed with a narrow, lockfile-only
    `pnpm update vitest @vitest/mocker` (patched at `4.1.11`) that leaves
    every other pinned dependency untouched (92-line diff per form,
    `package.json`'s existing `^4.1.10` specifier already covers the
    patch and only bumps to `^4.1.11`); the 1 remaining form
    (`agile-consulting-scorecard-for-hiring-help`) was pinned to the
    older `vitest@^3.2.7` line, for which no patched release exists (the
    vulnerable range is `>= 2.1.0, < 4.1.11`), so it needed a real major
    bump to `^4.1.11` instead — verified safe by actually running its
    test suite (64/64 passing) and `svelte-check` (0 errors) after.
  - **2 high (`js-yaml`, GHSA-2883-xcg3-v3hh / CVE-2026-84375 — a
    `maxTotalMergeKeys` CPU-exhaustion DoS), affecting
    `pre-anaesthesia-assessment` and
    `pre-operative-assessment-by-clinician` only:** transitive-only
    (pulled in by `@eslint/eslintrc`, not a direct dependency), so no
    package.json specifier could pin it directly. Added a
    `pnpm.overrides` entry and ran a full `pnpm update --lockfile-only`
    for just these 2 forms (patched at `4.3.2`) — a broader,
    within-existing-semver-range diff than the narrow fix above, but
    bounded to 2 forms and verified safe the same way (test suites green,
    `svelte-check` clean) before accepting it.
  - Verified fleet-wide afterward: no `pnpm-lock.yaml` still resolves a
    vulnerable `vitest`/`@vitest/mocker`/`js-yaml` version;
    `bin/svelte-pnpm-workspace-fix --check --all` and
    `bin/lily-svelte-refactor --check --all` both stayed clean.

### Added

- **New `bin/sync-form-tasks-checkboxes`: check off stale per-form
  `tasks.md`/`plan.md` items whose named artefact already exists on
  disk.** Every form's checklist began life as `bin/create-form`'s
  scaffold template; fleet-wide tooling since has built almost all of
  that work directly (SQL migrations, generated XML/FHIR/protobuf/OpenAPI,
  `front-end-with-html/`, `front-end-with-svelte/`, `back-end-with-axum/`,
  `doc/` pages, ...) without ever going back to tick the original
  per-form list — 1856 stale `- [ ]` lines found in `tasks.md` fleet-wide,
  plus another 69 in `plan.md` once the sweep was extended there too.
  Deliberately conservative: a line only flips to `[x]` when *every*
  backtick-quoted token on it resolves to a real, non-empty file or
  directory relative to that form's own directory; a line with no
  backtick-quoted path, or any backtick span that's a command invocation
  rather than a path (`bin/test-form <slug>`, `cargo test`) is left
  untouched rather than guessed at — verifying those would need a live
  Postgres per crate (~45s/crate observed), far too slow to run fleet-wide
  as a documentation sync. 450/1856 `tasks.md` + 36/69 `plan.md` eligible
  and closed under this rule; the rest are prose-only scaffold items with
  no path claim to mechanically verify, correctly left open. The root
  `tasks.md` remains the actually-maintained fleet backlog — this only
  keeps the per-form snapshots from misleading a reader into thinking
  finished work is outstanding. Not wired into the CI Verify block: unlike
  a generated-artefact drift detector, a form with genuinely unfinished
  work will always show legitimate pending items, so "pending > 0" isn't
  drift to fail a build on — it's a maintenance utility, run occasionally
  like `bin/update`.

- **New `bin/generate-api-transcripts`: a real, live-server POST-then-GET
  transcript per crate (`examples/api-create.http`), 336/336 eligible
  crates — and it found 3 more real bugs in `bin/loco-seed-data-rollout`
  that `cargo check` structurally cannot see.** Reuses
  `bin/loco-integration-test-rollout`'s field-parsing/value-synthesis so
  the POSTed body matches that tool's own generated test; scoped to the
  same uniform `controllers/patient.rs` shape (336/356), since the
  obvious first target — `cardiology-request`, this repo's own "gold
  reference" — turned out to have no dedicated patient controller at
  all, confirming a fleet-wide generic tool needs that same scoping.

  Bugs found and fixed in `bin/loco-seed-data-rollout` by actually
  running the seeded server rather than just compiling against it:
  1. Foreign-key target resolution by column-name guessing broke on
     irregular plurals (`thrombosis` -> `thromboses`), already-plural
     or unpluralized table names (`respect`, `ottawa_ankle_rules`), and
     semantically-named columns sharing no substring with their target
     (`author_id` -> `clinicians`) — all found via a real FK-violation
     error at insert time, not a guess. Fixed to parse each entity's own
     authoritative `#[sea_orm(belongs_to = ...)]` relation first,
     falling back to the name guess only when no relation is declared.
  2. A hardcoded "`deleted_at` is always nullable" assumption broke on
     the one crate (`advance-statement-about-care`) where it isn't — a
     separate, pre-existing entity bug, flagged not fixed here.
  3. A name-based heuristic ("allergies" -> a free-text string) matched
     `risk_factors_allergies: bool` by substring and handed it a string
     the column couldn't deserialize. Fixed (in this tool and its two
     siblings, `generate-api-transcripts` and
     `loco-integration-test-rollout`, for consistency) to check a
     heuristic's value type is actually compatible with the column's
     real type before using it.

  Also found two environment-specific quirks, not repo bugs: macOS
  resolves a bare `localhost` server bind to IPv6-only, so probing
  `127.0.0.1` gets refused even though the server is listening; and the
  same 9 crates `bin/loco-missing-request-test-stubs-fix` already
  flagged as "built via an earlier/different process" default to
  Postgres port `5433`, not the fleet's usual `5432`.

  Verified throughout: `cargo check` clean on every crate touched; live
  `migrate` + `seed` + row/FK-linkage queries against a real scratch
  Postgres confirming each fix; every one of the 336 transcripts is a
  real HTTP exchange against a real running server, not synthesized.

- **New `bin/verify-personas` (+ `e2e/verify-personas.mjs`): a UI-level
  complement to `bin/test-personas`.** For every eligible form, drives the
  real wizard through a fresh headless-browser page per `personas.json`
  entry — inject `state` via `window.__FORM_STATE__.setState()`, autofill
  any still-empty required field, click `#submit-btn` — and asserts no
  page error and a real rendered report. This exercises the wizard's own
  submit/render code path, which `bin/test-personas` never touches (it
  calls the scoring engine module directly). A validation block after
  autofill is logged as informational, not a failure, since several
  personas are deliberately incomplete by design to exercise the engine's
  own incompleteness handling. Result: 265/265 forms clean, 913/913
  personas checked, 0 hard failures. Found and fixed two real bugs in the
  tool itself first (a page-reuse state race between personas, and a
  false-positive empty-state substring check) — see `tasks.md` for detail.

- **New `bin/loco-seed-data-rollout`: implements every Loco crate's empty
  `App::seed()` hook, and overturns this session's own earlier
  assumption about the fleet's primary-key convention along the way.**
  `cargo <bin> db seed --from src/fixtures` calls `seed(ctx, base)`,
  which every scaffolded crate leaves a no-op (or, in the dominant case,
  seeding only the Loco-scaffolded `users` auth table). The tool
  discovers each crate's domain tables from `models/_entities/*.rs`,
  parses each `Model`'s fields, detects foreign keys, topologically
  sorts the tables, and inserts a `loco_rs::db::seed::<T>()` call
  sequence into the *existing* `seed()` body — never replacing whatever
  it already seeds — plus one generated YAML fixture per table.

  A fleet survey done before generalizing (piloting on
  `cardiology-request` first, then re-checking against a second,
  differently-shaped crate before trusting the pattern) found only 2/338
  crates use a `Uuid` primary key — the other 336 use the Loco scaffold's
  `i64` auto-increment default, which `sql/` (the source of truth) never
  specifies (always `UUID`). This is exactly the "UUID vs i64 mismatch"
  this backlog item was originally blocked on; an earlier note this
  session had assumed it was resolved fleet-wide by the relational
  per-table-entity convention, conflating table *structure* (genuinely
  fleet-wide now) with primary-key *type* (still split). Confirmed live
  that `loco_rs::db::seed` handles both correctly: it deserializes a
  fixture row straight into the entity `Model`, inserts an explicit id
  into a `SERIAL` column without complaint, and resets the sequence to
  `MAX(id)+1` afterward — verified by inserting a real row post-seed and
  checking its id continued correctly, not assumed from the source.

  Result: 352/356 crates changed. 1 SKIP found a real, separate,
  pre-existing bug: `united-kingdom-statement-of-fitness-for-work`'s
  main-table entity carries a `united_kingdom_statement_of_fitness_for_work_id`
  column that self-references its own table — `sql/` has no such column
  (it has `is_duplicate_of`, which the entity is missing entirely),
  so this looks like a scaffold-generation mistake predating this
  session. Flagged, not fixed here, to keep this change's own scope to
  seed data. Verified: live `cargo loco db migrate` + `db seed --from
  src/fixtures` + row/FK-linkage queries against a real scratch Postgres
  on 6 structurally diverse crates (both PK-type paths, the
  `users`-preserving insertion, the sequence-reset behaviour), and
  `cargo check` clean fleet-wide.

- **New `bin/verify-blank-submit` (+ `e2e/verify-blank-submit.mjs`): a
  cheap, fleet-safe partial answer to "wizard blocks invalid
  submission."** Loads every wizard's own blank/default state (no
  persona needed) and clicks `#submit-btn`, asserting the wizard never
  crashes regardless of its own validation rules. The literal backlog
  ask — hand-curating an `example-invalid.json` fixture plus its exact
  expected error-message list for 350+ forms — is genuine per-form
  content authorship, not a mechanical sweep, so it remains undone; this
  is the mechanical subset of that ask. Result: 348/348 forms clean, 0
  crashes. Flagged (not fixed) 28 forms that render a full report on an
  entirely blank submit — several look like a genuine gap in
  clinically/legally significant documents (`consent-to-treatment`,
  `who-acute-referral-form`, the UK DVLA/MAT B1/fit-note forms among
  them) rather than an intentional all-optional design; deciding which
  fields should become mandatory is a per-form judgment call left for a
  follow-up pass (see `tasks.md`).

- **Svelte Autosave restore banner, fleet-wide (305/355 forms) — and a
  real, severe, previously-undiscovered bug found and fixed along the
  way: Svelte Autosave silently failed to restore a draft on the `/new`
  route for ~308 forms.** Started as a reference-implementation-only
  change on `cardiology-request` (add `hadDraftAtLoad` +
  `RestoreBanner.svelte`, mirroring the HTML side's
  `js/restore-banner.js`); building a *second* reference form
  (`glasgow-coma-scale`) to prove the pattern generalized exposed the
  real bug live, not by inspection: fill a field, reload, and the field
  came back empty — with localStorage itself already overwritten with
  blank data by the time of the check.

  Root cause, two compounding defects in the dominant `loadForId(id,
  seed)` store shape:
  1. `id = $state('new')`. The wizard page only calls `loadForId(id,
     seed)` — the only place that reads a saved draft back out of
     localStorage — when `store.id !== id`. Since a fresh `/new` visit's
     route id is the literal string `'new'`, this guard is false from
     the very first render, so `loadForId()` never runs at all on the
     single most common route in the fleet.
  2. Even with (1) fixed, the constructor's persistence `$effect` fires
     immediately at store construction (module import time) with the
     blank initial `data`, before the page's own effect gets a chance to
     call `loadForId()` — clobbering a good draft with blanks moments
     before it would have been read back.

  `cardiology-request` alone already carried the correct pattern for
  both (fixed on itself back on 2026-09-08 while building Export/Import,
  per its own commit history) — but that fix was never generalized
  beyond the one reference form, so it silently never protected the
  other ~308 Svelte forms sharing the same store shape.

  Surveyed the fleet before generalizing (not assumed): 308/311
  `loadForId`-shape stores had defect (1), of which 345 (308 + the 37
  single-instance stores, unaffected — see below) matched an *exact*
  persist-effect anchor a mechanical fix could target safely. New
  `bin/svelte-autosave-restore-fix` applies both fixes plus the
  `hadDraftAtLoad` field and wires `RestoreBanner.svelte` (built on the
  existing `Alert.svelte` headless component) wherever its dependencies
  exist; where they don't (15 forms), it still applies the bug fix alone
  (a working, silent restore beats a broken one, banner or not).
  Deliberately does **not** touch the single-instance, constructor-only
  store shape (37 forms, e.g. `genetic-test-result`): that shape reads
  and restores localStorage synchronously inside its own constructor,
  before its persistence effect is even created, so it never had either
  defect.

  Result: **305/355 forms fixed**, 50 SKIP (mostly single-instance
  stores with nothing to fix, or a handful of outlier store/page
  shapes). Verified: `pnpm check` 0 errors/0 warnings on all 305 changed
  forms; a 25-form random `vitest run` sample, all passing; live
  Playwright round-trips (fill → reload → draft + banner restored →
  discard clears both) on 4 structurally distinct forms
  (`cardiology-request`, `glasgow-coma-scale`, `dental-assessment`,
  `x-ray-test-request`) plus a banner-less store-only fix
  (`stroke-assessment`). Found and fixed one more real, unrelated
  pre-existing bug along the way while running `pnpm check` fleet-wide:
  `diabetes-eye-screening`'s Svelte engine imported `./diabetes-eye-rules`
  / `#lib/engine/diabetes-eye-grader.js` (matching its own tests, docs,
  and every call site) but the files on disk were misnamed
  `diabetic-eye-*` — renamed the files to match every reference rather
  than the reverse, which would have needed 5+ edits instead of 2.

  Not attempted: the 50 SKIP forms' individual outlier shapes, and the
  Svelte restore banner for the `*-test-result` family and other forms
  outside this tool's detected shapes — left for a follow-up pass.

### Fixed

- **Fixed a real, fleet-wide invalid FHIR R5 property in generated persona
  Bundles (135 files across 37 `*-test-result` forms), found by CI's own
  "FHIR R5 validation" job the first time it ever got a chance to actually
  complete instead of hanging on the terminology server.**
  `bin/generate-persona-fhir-bundles.py`'s `build_persona_flag()` emitted
  a `DetectedIssue.detectedIssueManagement` element with a `concept` child
  — neither name exists in FHIR R5 (`DetectedIssue.mitigation`, 0..\*, is
  the real element; its one required child is `action`, not `concept`).
  Fixed the generator and regenerated: 189 persona bundles across 37 forms
  (135 files changed). Verified against the real HL7 FHIR R5 validator
  (`validator_cli.jar`, `-tx n/a`) on the previously-failing file plus a
  cross-form sample: `Success: 0 errors` on every one.
- **Fixed double-mojibake corruption in two forms' `CHANGELOG.md`**
  (`pre-operative-assessment-by-clinician`, `pre-anaesthesia-assessment`):
  em-dashes and one right-arrow had been round-tripped through the wrong
  encoding twice (UTF-8 decoded as Latin-1, re-saved as UTF-8, twice
  over), rendering as `Ã¢ÂÂ`/`â` on GitHub. Isolated to these two files —
  0/356 elsewhere — so this was a historical hand-edit, not a generator
  bug; `bin/generate-changelog-and-examples.py --check` stays clean.
- **Fleet-wide WCAG AA colour-contrast sweep: `bin/test-e2e --html --all`
  run in full for the first time this session (355 forms), found 18
  failures, fixed via a new `bin/html-error-message-contrast-fix`,
  re-run three times as the fix itself was corrected, ending 355/355
  clean (710/710 tests).** Root cause, common to all of it: several
  semantic-colour CSS custom properties (`--color-danger`,
  `--color-success`, `--color-warning`, `--color-info`) are used
  directly as *text* colour (or, for warning, as a white-text button
  fill) against the raw Lily brand token's own value — each comfortably
  legible as an *accent* (a border, an icon, a light background tint)
  but too light for AA text contrast against white (1.75:1–2.88:1;
  needs 4.5:1). `--color-danger: var(--color-error);` alone was present
  in 352/355 forms — only 18 failed outright because the rest don't
  render a visible error message at the smoke test's default page
  state; the other 334 carried the identical latent bug.
  - Darkened each token to a same-hue shade that clears 4.5:1 against
    white: `--color-danger` #ff627d→#b24457 (5.44:1), `--color-success`
    #00d390→#007e56 (5.10:1), `--color-warning` #fcb700→#976d00
    (4.66:1), `--color-info` #00bafe→#0078a5 (4.96:1, pre-emptive — not
    caught failing by this smoke test, but the identical
    never-safe-as-text token shape).
  - **First attempt at success/warning/info got it wrong and was
    reverted before commit.** Overriding the raw token directly also
    darkens `--color-success-bg: color-mix(in oklab,
    var(--color-success) 18%, var(--color-base-100))`, which derives
    from the *same* token — so the badge's own background darkened
    along with its text and undercut the fix. Verified live (not
    assumed): `--color-danger` didn't have this problem
    (`--color-danger-bg` derives from the untouched `--color-error`),
    but re-running the full sweep after the success/warning/info change
    showed `meeting`'s "Organizer" badge only 3.97:1 (needs 4.5:1) — the
    darkened text on its now-also-darkened background. Fixed by also
    freezing `--color-success-bg`/`--color-warning-bg` to the *original*
    raw hex (not the token, which now points at the darkened value),
    decoupling text from background; re-verified live before moving on.
  - A third, unrelated near-miss survived even that: `--color-muted`
    (`color-mix(in oklab, var(--color-base-content) 62%,
    var(--color-base-100))`, identical in 334/355 forms, used for plain
    body/muted text everywhere) at 4.41:1 against `--color-warning-bg`
    specifically — off by 0.09, only visible in
    `biopsy-test-request`'s default demo data (a "medium" severity
    flag). Bumped the mix from 62% to 68% (kept relative, not a
    hardcoded hex — `--color-base-content` is theme-swappable in these
    forms): 5.47:1 against the warning tint, and better against white
    too (7.09:1 vs 5.73:1 before).
  - Verified throughout with real installs and live renders, not
    assumed: each stage re-checked via `bin/lily-html-refactor
    --check --all` (0 drift) and a full `bin/test-e2e --html --all`
    re-run; the regression in the middle was caught by exactly that
    discipline — re-running instead of trusting the first "fixed"
    result.

- **`bin/test-e2e --html` a11y sweep, run as verification after the theme
  re-sync above, caught a real, pre-existing `color-contrast` violation**
  in `international-certificate-of-vaccination-or-prophylaxis` (a "theme
  collision" bespoke page, so untouched by that re-sync — confirmed via
  `git blame` the bug predates this session, July 2026). Root cause:
  `--color-primary` was referenced 5 times (border, focus ring, progress
  bar, the in-progress step badge) but never actually *defined* — only
  `--color-primary-dark`/`-light` were, both derived from it. An
  undefined custom property makes the declaration invalid at computed-
  value time, so `background: var(--color-primary)` silently fell back
  to transparent; the step badge's white text then rendered with no
  background of its own, and axe walked up to the yellow `.page-header`
  behind it (1.65:1, needs 4.5:1). The exact same bug — same variable,
  same never-defined pattern — was also present in
  `united-kingdom-statement-of-fitness-for-work`, whose own
  `--colour-nhs-blue: #005eb8` was the obvious, unambiguous intended
  value (6.38:1, fixed directly). ICVP had no such unambiguous sibling
  value; `--color-primary-dark: #e65100` alone only reaches 3.79:1 with
  the badge's white text, so set `--color-primary` to a computed darker
  shade in the same hue (`#cf4800`, 4.59:1) rather than inventing an
  unrelated color. Re-verified both forms pass `bin/test-e2e --html`;
  visually confirmed the ICVP fix on a fresh render — the step badge is
  now a legible, appropriately-branded deep-orange pill instead of
  invisible white text.

- **`bin/lily-svelte-sync --check` reported 2 files drifted, which turned
  out to be the tip of a much bigger pin refresh** — a routine audit
  sweep found `forms/lily-svelte-version.md` still pinned `e05a138e6`
  while the local Lily Design System checkout had moved to `a89961e8f`
  (5 days of upstream work: DTCG token files, GDS v6, accessibility
  audit pack). The immediate finding was small: `Kbd.svelte` now renders
  a semantic `<kbd>` element instead of a generic `<div>` (plus its
  matching test); no form actually vendors `Kbd` (`git ls-files
  '*/front-end-with-svelte/src/lib/components/ui/Kbd.svelte'` is empty),
  so this alone was zero runtime impact. Refreshing the pin
  (`bin/lily-svelte-sync`, `bin/lily-sync`) exposed the real scope,
  though: `bin/svelte-theme-css-sync --check` and
  `bin/html-theme-locale-select-refactor --check` both then reported
  **all 355 forms'** vendored theme catalogues drifted — 90 upstream
  files, +22,190/−2,814 lines. Applied fleet-wide
  (`bin/svelte-theme-css-sync --apply`,
  `bin/html-theme-locale-select-refactor --apply`; 351 processed, 4
  skipped for a pre-existing theme-collision slug) after confirming the
  scale with the user first. Re-verified: `bin/lily-html-refactor`,
  `bin/lily-svelte-refactor`, `bin/test-vendored-uniformity`, `bin/test`,
  `bin/test-personas` (207/207), and `bin/test-engines` (279/279) all
  clean; visually spot-checked the reference form
  (`pre-operative-assessment-by-clinician`) in both stacks across
  light/dark/a third theme via Playwright — no console errors, no
  visual breakage, legible in every theme checked.
- **Dependabot alerts, enabled per `spec/dependabot/`, immediately surfaced
  207 real open vulnerabilities (7 critical, 60 high, 126 moderate, 14
  low) — down to 3 (all low, no safe fix available) after triage:**
  - `formexamples.github.io/package.json` carried four dependencies never
    referenced anywhere in the site's source or scripts — `migrate`,
    `npx`, `package`, `sv`. `npx` alone (a package that has no reason to
    be a project dependency at all; it ships with npm itself) dragged in
    its own deeply bundled, years-old copy of npm and accounted for most
    of the 84 alerts against this file, the production site's actual
    `npm ci` build lockfile. Removed all four; `npm audit` dropped from
    66 to 3 low-severity findings; `npm run check` and `npm run build`
    verified clean against the regenerated lockfile.
  - 3 of the 355 forms' `front-end-with-svelte/` (`cognitive-assessment`,
    `predicting-risk-of-cardiovascular-disease-events`,
    `prescription-request`) carried a leftover npm `package-lock.json`
    dated before the `pnpm-lock.yaml` beside it — every other form has
    `pnpm-lock.yaml` only. Nothing installs from these stale files (46
    of the 207 alerts, against files no build ever reads); deleted.
  - The remaining 113 (medium-severity, one per Loco crate as GitHub's
    scan progressed across the fleet in stages) were the same
    `opentelemetry_sdk` unbounded-memory-on-oversized-baggage-header
    advisory (GHSA-w9wp-h8wv-79jx). Grepped this fleet's own code and
    loco-rs 1.1.0's source for the only vulnerable function,
    `BaggagePropagator::extract_with_context` — neither calls it, so the
    path is unreachable. Dismissed via the GitHub API with that reasoning
    on record, the same basis already used for RUSTSEC-2023-0071 in
    `deny.toml`; a synchronized major-version bump of the whole
    OpenTelemetry stack (0.27 → 0.32+) across all 355 crates is real work
    disproportionate to an unreachable, DoS-only finding.
  - The 3 remaining low-severity alerts are the same transitive `cookie`
    advisory inside `@sveltejs/kit`'s own dependency tree in three
    different lockfiles; `npm audit fix --force` can only "fix" it by
    downgrading `@sveltejs/kit` to a 2022-era prerelease, so left for a
    real upstream fix via the existing Dependabot npm watch instead of a
    regression.
- **CI went fully green for the first time in this repository's history**
  (run [33213955606](https://github.com/FormExamples/form-examples/actions/runs/33213955606):
  every job — both matrices, FHIR, drift, SQL apply, structure — `success`,
  confirmed via `gh run view`, not assumed). Getting there took ten more
  real, previously-undiscovered bugs, each found by watching an actual CI
  run rather than guessing what it would do:
  - Two forms' `locales.ts` had regressed to non-canonical content in a
    merge conflict two days earlier, failing `bin/test-vendored-uniformity`;
    restored from the fleet-uniform content every other form carries.
  - `bin/xml-representations/generate-xml-representations.py` wrote example
    values into XML elements unescaped, breaking well-formedness wherever a
    SQL CHECK-constraint enum contained a literal `<` (2 forms), and never
    deleted a stale `.xml`/`.dtd` left over from a renamed or dropped table
    (260 orphaned files across 110 forms). Both fixed at the generator.
  - `@sveltejs/kit@3.0.0-next.23` (the fleet's pin) renamed
    `$app/environment` to `$app/env`, keeping the old path only as a
    type-less deprecated shim — `svelte-check` fails outright on it fleet-
    wide. (An earlier attempt in this same investigation misdiagnosed this
    as a missing `svelte.config.js` and was reverted before landing.) 7
    forms' hand-written `vitest.config.ts` stubbed the old module path for
    their store tests, so fixing the source imports back to `$app/env`
    needed the stub's alias key fixed to match; new
    `bin/svelte-vitest-app-env-alias-fix`.
  - 11 forms' `App::seed()` carried a stray `let _ = base;` left over from
    before `bin/loco-seed-base-rename` renamed the parameter it referenced
    to `_base` — a hard `E0425` compile error, not a lint. New
    `bin/loco-seed-base-stray-usage-fix`.
  - Every Rust CI shard was failing identically on the runner's own "No
    space left on device": ~44 independent Loco crates per shard, each
    leaving its `target/` behind, filled the disk before the shard could
    finish. Fixed by freeing preinstalled runner toolchains and wiping each
    crate's `target/` once it's done — at the cost of Swatinem/rust-cache's
    cross-run warm start, which was never reliable while shards were
    disk-overflowing anyway.
  - FHIR CI had never once completed: the validator's default terminology-
    server round-trip (`-tx http://tx.fhir.org`) against 2,600+ generated
    resources hung for hours with no output. Fixed with `-tx n/a` (~19s for
    the whole fleet locally) — which then surfaced the real validation
    errors it had been masking: 1,090 empty `valueString`s (FHIR forbids an
    empty primitive value) across 522 files; every example Bundle declared
    `type: document` without the Composition/identifier it requires,
    changed to `type: collection`; `DetectedIssue.severity` values outside
    FHIR's fixed `high|moderate|low` set (22 distinct words across the
    fleet) now go through a proper map with a safe default; two fabricated
    `patient-ethnicity`/`patient-occupation` extension URLs (3 forms)
    removed rather than standing up a custom FHIR IG to carry two ad hoc
    fields.
  - The workflow's `concurrency` group covered every trigger type, so a
    `schedule` run (GitHub can queue these for hours during high load —
    a 03:17 UTC cron here actually started at 15:22 UTC) cancelled a real,
    in-progress push-triggered run outright, discarding hours of Rust-
    matrix work. Scoped the group by `github.event_name` so push and
    schedule runs no longer compete.
  - `cargo loco generate scaffold`'s `config/test.yaml` ships
    `max_connections: 1` with a 500ms `connect_timeout` — a genuine race
    with `cargo test`'s default multi-threaded concurrency
    (`SqlxError(PoolTimedOut)` the moment two DB-touching tests in one
    crate run at once), not unexplained flakiness. Raised to 10 fleet-wide
    (355 forms, two different literal shapes); new
    `bin/loco-test-max-connections-fix`.
  - The nightly E2E job's `e2e/.gitignore` listed `package-lock.json`, so
    `npm ci` had no lockfile to install from — this schedule-only job had
    never been able to get past its install step. Lockfile committed.
- CI's Rust and Svelte matrices, which had never gone green on this
  repository (confirmed against GitHub's run history, including every run
  v1.0.0's own commits triggered) — two pre-existing, fleet-wide bugs,
  neither introduced by v1.0.0:
  - Every `loco new` scaffold ships an unused `base` parameter on
    `App::seed()` and a redundant `&` in the generated test's
    `auth_header()` helper; both fail `clippy -D warnings` by default on
    346/355 crates. New `bin/loco-seed-base-rename` and
    `bin/loco-test-auth-header-fix` (each `--check`-gated, wired into the
    generated setup script) fix and guard both fleet-wide.
  - The Svelte CI job ran `npm ci` against front-ends that are pnpm-only
    projects (no `package-lock.json`), which has failed immediately since
    npm 5. Switched to `pnpm/action-setup` + `pnpm install
    --frozen-lockfile`, matching `bin/test-e2e --svelte` and the
    documented dev workflow.
- Watching that fix's own CI run (rather than assuming it worked) surfaced
  two more pre-existing bugs it didn't touch:
  - The drift job's `bin/openapi/generate-openapi-combined.py` needs
    PyYAML, which the job's Python setup never installed — ran locally
    only because PyYAML happens to already be present on the maintainer's
    machine. Added `pip install pyyaml` to the drift job.
  - Every one of the 355 `front-end-with-svelte/pnpm-workspace.yaml` files
    was missing the `packages:` key pnpm 9 (the CI-pinned version)
    requires — `ERROR packages field missing or empty`, failing all 8
    Svelte shards outright before any real work ran. The local pnpm 11
    tolerates the omission, which is why this went unnoticed. New
    `bin/svelte-pnpm-workspace-fix` adds `packages: ['.']` fleet-wide and
    normalizes the same file's `allowBuilds.esbuild` (a stray unfilled
    template string in 32 files, `false` in 1) to `true`. Verified with a
    real pnpm 9 binary, not the local pnpm 11 that cannot see the bug.
- `bin/lib/engine-loader.js`'s `NON_ENGINE` skip-list wrongly excluded
  `form-validator.js` as a presumed generic DOM utility; it is the actual
  scoring engine's entry file in the 4 forms that use that name
  (`code-of-conduct-notice`, `consent-to-treatment`,
  `medical-records-release-permission`,
  `research-and-planning-privacy-notice`), so both `bin/test-engines` and
  `bin/test-personas` silently failed to load them. Found authoring
  `consent-to-treatment`'s personas; fixed and re-verified.
- A `bin/test-personas --update` run against a formula engine that uses
  `Math.pow()` with a fractional exponent (the eGFR calculator's CKD-EPI
  equation) recorded an `expected` that failed CI's drift job outright —
  `expected` was computed on local Node v26.7.0; CI runs the pinned Node
  22, and `Math.pow()`'s IEEE 754 result for a non-integer exponent is not
  guaranteed bit-identical across V8/Node versions (both mismatches were
  in `egfrRaw`'s last one or two digits; the rounded, displayed value and
  classification were unaffected either way). `bin/test-personas` compares
  exact JSON, so even a last-ULP difference fails it. Fixed by installing
  Node 22.23.2 via mise (matching `ci.yml`'s pin) and regenerating
  `expected` with that binary — confirmed the mismatch reproduces on
  Node 26 and disappears on Node 22, rather than assuming the fix.
  **Lesson for authoring personas on a formula engine that uses `pow()`,
  `sqrt()`, or similar: regenerate `--update` under the CI-pinned Node
  version, not whatever's on `PATH` locally.**
- The Node 22 → 26 pin bump (below) reproduced the exact same
  `estimated-glomerular-filtration-rate-calculator` ULP mismatch in the
  opposite direction: `bin/test-personas` run fleet-wide under Node 26
  (207 personas, 355 forms) found 2 of that form's personas' `egfrRaw`
  off in the last digit against `expected` recorded under Node 22
  (`g2-mildly-decreased-middle-aged`, `g5-kidney-failure`; the rounded
  `egfr` and `egfrStage` were unaffected). Regenerated `expected` under
  Node 26.8.1 to match the new pin; fleet-wide personas and
  `bin/test-engines` both verified clean under Node 26 afterward
  (207/207 and 279/279 respectively).
- `forms/pre-operative-assessment-by-patient/.npmrc` sat at the form root,
  not inside `front-end-with-svelte/` where its sibling 109 forms all
  carry theirs — no `package.json` or `pnpm-workspace.yaml` next to it, so
  its `engine-strict=true` had never constrained anything. Moved to the
  correct location.
- **Loco JSON API served/accepted snake_case, not camelCase (fleet-wide,
  346/355 crates).** The `cargo loco generate scaffold` output never adds
  `#[serde(rename_all = "camelCase")]`, so the on-the-wire keys were
  snake_case — contradicting the repo's own convention and every
  front-end's already-camelCase requests (a latent contract mismatch;
  nothing was live-wired to break). New `bin/loco-camel-case-json-refactor`
  adds it to every domain controller `Params` struct and domain entity
  `Model` struct (never `auth.rs`/`users.rs`). Original scope estimate
  assumed a ~1400-file insta-snapshot regen; a direct fleet check found
  every crate's only real snapshot tests live in the Loco-scaffolded
  auth/users tests, and every domain `tests/models/<table>.rs` is an
  unfilled 31-line stub fleet-wide — so none was needed. It did surface
  the fleet's only 2 hand-written, non-stub `tests/requests/*.rs` files
  (found by scanning for size outliers against the 24-line scaffold-stub
  size) whose assertions were hardcoded to the old snake_case format
  (`apgar-score`, `architecture-decision-record`), fixed by hand alongside
  the tool. First fleet-wide apply attempt double-inserted the attribute
  on 15 crates with pre-existing partial coverage in the opposite
  attribute order — caught by a post-apply `cargo check` sample, fixed by
  scanning the whole attribute block rather than just the adjacent line,
  reverted, and re-applied clean. `--check` is the CI drift detector.
- `bin/generate-llms-txt.py --check` and `bin/generate-form-skills.py
  --check` were both red on a pristine tree: `diabetes-eye-screening`'s
  `llms.txt` had fallen behind `index.md`'s wording after a rename commit;
  14 forms had gained `examples/personas.json` since their `skills/` docs
  were last generated, so both `SKILL.md` files still said "no personas
  yet" and omitted the `bin/test-personas` gate. Regenerated both; `--check`
  now reports 0 drift fleet-wide.
- `bin/openapi/generate-openapi-combined.py --check` flagged
  `diabetes-assessment` and `neurodiversity-adjustment-response` as stale
  — their per-entity `openapi/*.yaml`/`protobuf/*.proto` had been resynced
  to `sql/` (a real, pre-existing drift: a rule-count comment and a
  missing enum value) as a side effect of an unrelated fleet-wide
  generator run, but the separate combined-spec generator hadn't been
  re-run for them. Regenerated; `--check` now reports 0 stale.
- **CI's `e2e` job ran only on the nightly schedule**, contradicting
  `docs/verification.md`'s own description of the intended design
  ("nightly + changed-forms"). Widened its `if:` gate to match
  `changes`/`structure` (every push/PR/workflow_dispatch, plus the
  nightly full sweep), added `needs: changes`, and scoped both
  `bin/test-e2e --html`/`--svelte` invocations to the changed-forms list
  on a push/PR touching only `forms/<slug>/…` paths — mirroring the
  `ALL`/`CHANGED` shell pattern the Rust and Svelte matrix jobs already
  use. A PR touching one form now gets E2E feedback without waiting for
  the next nightly run.

### Added

- **`spec/node-current-version/` applied fleet-wide** via a new
  `bin/node-current-version-set` (`--check` is the CI drift detector):
  `engines.node` pinned in all 358 `package.json` files (355 forms'
  `front-end-with-svelte`, one stray `front-end-with-html`, `e2e/`,
  `formexamples.github.io/`); `.npmrc`'s `engine-strict=true` confirmed on
  the 110 that already carry one (the spec creates nothing that doesn't
  already exist); no `.nvmrc`/`.tool-versions` exist yet, so those two
  spec steps are currently no-ops. Verified with real installs, not
  assumed: `npm install` under Node 25.9.0 against a `.npmrc` with
  `engine-strict=true` fails `EBADENGINE` as expected, and succeeds under
  26 — but the identical `.npmrc` setting is a **silent no-op under
  pnpm** (`pnpm install` only warns, never fails, even fresh with no
  cache) — the fleet's actual front-end package manager. Confirmed the
  mechanism that does work (`pnpm-workspace.yaml`'s camelCase
  `engineStrict: true`, raising `ERR_PNPM_UNSUPPORTED_ENGINE`) and had the
  tool set it alongside every `.npmrc`, beyond the spec's literal text but
  required to make its own stated verification requirement true for pnpm.
  Re-verified end to end on a real form after the fix: fails under Node
  25.9.0, succeeds under 26.

- [GitHub Sponsors](https://github.com/sponsors/joelparkerhenderson) as a
  funding channel: `.github/FUNDING.yml`, and `CONTRIBUTING.md`'s "Donate
  money" item now points to it instead of stating there is no funding
  mechanism — a personal sponsorship of the sole maintainer, not of an
  organization; the project still has no legal entity, and this doesn't
  change that. Open Collective, the spec's other half, is explicitly
  deferred: it needs a fiscal host or a legal entity this project
  deliberately doesn't have.

- **`forms/diabetes-podiatry-assessment` built to full four-layer depth** —
  the fleet's one remaining `bin/create-form` scaffold that had never been
  filled in (0-byte `index.md`/`AGENTS.md`, `bin/test-form` failing with 33
  errors). A diabetic foot risk-screening record aligned with NICE NG19
  (*Diabetic foot problems: prevention and management*): per-foot sensory
  neuropathy, pedal pulses, deformity, callus, skin breakdown, active
  ulceration + severity, ulceration/amputation history, and a
  suspected-Charcot-foot marker, plus patient-wide risk factors (renal
  replacement therapy, visual acuity, self-care, footwear); the engine
  classifies each foot's risk, takes the worse foot (raised by patient-wide
  overrides), and routes to a review pathway with a flagged-issues list.
  SQL, spec, docs, and the Loco back-end (relational, every fleet
  convention tool applied and `--check`-clean) built directly; both
  front-ends (HTML + Svelte, 114 Svelte files) built by parallel background
  agents against the finished SQL/spec ground truth. A real bug was caught
  during the Svelte port — `hasHistory(foot)` checked `previousAmputation
  !== 'none'`, but the unanswered default is `''` not `'none'`, so a blank
  foot incorrectly counted as having history (1-month interval instead of
  the intended 3-month one) — fixed in both engines and re-verified.
  `bin/test-form diabetes-podiatry-assessment` now passes; fleet-wide
  `bin/test` is 356/356 PASS, 0 FAIL.

- **Persona backlog closed for every scorable form.** Authored 6
  hand-curated `examples/personas.json` scenarios for
  `diabetes-podiatry-assessment` (low / moderate / high-combined-factors /
  high-with-ulcer-history / active-urgent-ulcer /
  active-urgent-suspected-Charcot), the fleet's last form with a real
  engine but no personas. `bin/test-personas` fleet-wide: forms 353/353
  PASS (0 FAIL), personas 1183/1183 PASS (0 FAIL); the 3 remaining
  personas-less forms (`architecture-decision-record`,
  `legal-requirements-privacy-notice`, `screening-program-privacy-notice`)
  are confirmed genuinely engine-less documentation/notice forms by design
  (`bin/test-engines`'s own NONE classification), not a gap.
  `bin/test-engines` also re-verified clean: PASS 353 / SKIP 0 / FAIL 0 /
  NONE 3 — the "63 SKIP" figure recorded against this item earlier in this
  file was stale.

- Trusted Publishing recorded as general supply-chain policy in
  `SECURITY.md`, per `spec/trusted-publishing/`: if this or any future
  project of this maintainer's publishes a package from CI, OIDC-based
  short-lived credentials are the intended mechanism, not a stored API
  token. Not yet applicable here — this repository doesn't publish a
  package today, and `INSTALL.md` is explicit that it never will.
- Personas for `anion-gap-calculator` (every classification band — normal,
  high, very-high, low — plus the hypoalbuminaemia-masking case, where a
  reassuring raw gap hides a raised albumin-corrected one, and the
  incomplete/unknown path) and `corrected-calcium-calculator` (normal,
  mild and severe hypocalcaemia, mild and severe hypercalcaemia,
  incomplete). Fleet persona total 186 → 188. Personas for
  `estimated-glomerular-filtration-rate-calculator`: every CKD G-stage
  (G1–G5), the non-steady-state caveat (a numeric eGFR still computes but
  shouldn't be relied on for staging during a possible acute kidney
  injury), and incomplete. Fleet persona total 188 → 189.
- Personas for `advance-decision-to-refuse-treatment` (a valid general
  refusal; a form complete on every required MCA field but missing
  recommended ones; a life-sustaining refusal missing the s25(5) statutory
  written-statement/signature/witness formalities — invalid) and
  `advance-statement-about-care` (partial with full content but no
  signature; complete once witnessed; verified once the GP also
  acknowledges it — the engine's three-tier ladder exercised end to end).
  Fleet persona total 179 → 181. Personas for
  `cardiopulmonary-resuscitation-training` (pass with every criterion met;
  fail on three accumulated non-critical deficiencies; fail on three
  critical failures — rate, depth, and no visible chest rise) and
  `consent-to-treatment` (complete at all 26 required fields; incomplete
  missing 6 identification/scheduling fields; incomplete missing only the
  two witness fields, since the engine's status is binary). Fleet persona
  total 181 → 183.
- **`spec/monorepo-github-pages/` implemented**: a new
  `bin/publish-github-pages-subtree` publishes `formexamples.github.io/`'s
  tree via `git subtree push` to the sibling, top-level, read-only
  `github.com/FormExamples/formexamples.github.io` repo — the
  GitHub-convention `<org>.github.io` repo, empty since its creation on
  2026-05-02, auto-served at the domain root rather than nested under
  `/form-examples/` the way this monorepo's own Pages deploy is. Added
  `formexamples.github.io/.github/workflows/deploy.yml`: inert in the
  monorepo (GitHub only reads `.github/workflows/` at a repo's root) but
  becomes the sibling's real root-level deploy workflow once exported, so
  the sibling builds and redeploys itself on every future publish. The
  existing `deploy-formexamples.yml` (this monorepo's own Pages deploy)
  is untouched — the spec doesn't call for retiring it, and the two don't
  conflict (different paths under the same GitHub Pages domain).
  First real publish surfaced two things a dry-run split couldn't:
  pushing to a fresh `<org>.github.io` repo's `main` auto-enables classic
  branch-based ("legacy") Pages before the new `deploy.yml` gets a chance
  to run — fixed by explicitly setting `build_type=workflow` via the
  Pages API. And the deploy itself failed:
  `scripts/generate-forms-data.ts` resolves `../../forms` to list every
  form, which only exists inside the monorepo — nonexistent in the
  standalone export. Fixed to fall back to the already-committed
  `forms.generated.ts` when `../../forms` isn't there (regenerated fresh
  whenever this runs inside the monorepo, same as before); that file is
  consequently no longer gitignored, so the fallback has something
  correct to fall back to.
- New root `Makefile`: `make github-pages` (also the default target)
  delegates to a new POSIX shell script, `bin/make-github-pages` (renamed
  from `bin/publish-github-pages-subtree`), which runs
  `git subtree push --prefix=formexamples.github.io github-pages main`
  — plus adds the `github-pages` remote (renamed to match, from
  `formexamples-github-io-pages`) if it's missing, e.g. on a fresh clone,
  and supports `--dry-run`. Verified: `make github-pages` re-derives the
  identical split tree and reports "Everything up-to-date" against the
  already-published sibling. Preserved the file's prior sole content
  (a `claude mcp add …` command for the `svelte` MCP server, not valid
  Make syntax) as a leading comment rather than discarding it.

- **Loco API integration test rollout, Phase 1.** New
  `bin/loco-integration-test-rollout` upgrades every crate's
  scaffold-stub `tests/requests/patient.rs` (a bare "GET list returns
  200" check) into a real POST-then-GET-then-list HTTP round-trip test,
  mirroring the hand-written `apgar-score` reference. A genuine per-crate
  generator rather than a copy-vendor tool: a direct fleet check found
  the `patient` table's `Params` struct is not byte-identical fleet-wide
  (8+ distinct variants — some carry a `sex` CHECK-enum, some carry
  fitness/vitals fields like `waistAsCm`/`vo2Max`, some carry
  `deleted_at` in `Params`), so each crate's own field list is parsed
  from Rust source and cross-referenced against its own
  `sql/*create_table_patient.sql` CHECK constraints for realistic enum
  values, falling back to field-name heuristics or a per-Rust-type
  placeholder. 323/356 crates changed; 20 have no `patient` table; 9
  were found to have no domain request test stubs whatsoever (only
  `auth.rs`/`prepare_data.rs` wired) — a separate, real, pre-existing gap
  this surfaced but didn't fix, since it needs new test scaffolding +
  `mod.rs` wiring rather than upgrading an existing stub. Verified:
  `cargo check`/`clippy -D warnings` clean on 8 diverse crates spanning
  the `Params`-variant spread, `cargo test` green with a live scratch
  Postgres on 4. Extending the pattern to other domain tables (the
  form's own main table, clinician, grade trio) is separate, future
  scope. `--check` is the CI drift detector.

  **Same-day follow-up:** the 9 crates with no domain request test
  stubs at all were a real, separate gap, not a limitation of the
  rollout tool. New `bin/loco-missing-request-test-stubs-fix` scaffolds
  the missing stub for every domain controller in those 9 crates (68
  files) by reading each controller's own `routes()` function for its
  real route prefix, rather than re-deriving English pluralization
  independently. Re-running `loco-integration-test-rollout` afterward
  picked up their newly-created `patient.rs` and upgraded it too — all
  336/336 patient-bearing crates are now covered, `--check` reports 0
  pending. Verified: `cargo check`/`clippy -D warnings` clean on all 9,
  `cargo test` green with a live scratch Postgres on 4
  (54/43/43/33 tests, 0 failed).

- **Examples gallery page** on `formexamples.github.io`: a new `/examples`
  route, one card per form with `examples/personas.json` (353/356 — the 3
  without are confirmed genuinely engine-less by design), showing the
  form's title, `index.md` lead paragraph, and every persona's
  name/description (1183 total), each linking out to that form's
  `personas.json` and directory on GitHub. A client-side text filter
  narrows the list. New `scripts/generate-examples-data.ts`, wired into
  the same prebuild/predev/precheck hooks as the existing forms-data
  generator — no per-form hand-authoring needed. Verified: `pnpm check`
  (0/0), `pnpm build` succeeds.

- **CSV and TSV export samples per form.** New `bin/generate-export-samples`
  (wrapping `e2e/generate-export-samples.mjs`) generates
  `examples/export-sample.csv`/`.tsv` by driving the real wizard through a
  headless browser per form: inject the typical persona
  (`personas.json`'s first entry) via `window.__FORM_STATE__.setState()`,
  click the real "Download CSV"/"Download TSV" buttons, save the real
  download — guaranteeing fidelity to the actual export feature rather
  than reimplementing its serialization. 265/356 forms generated (91
  SKIP — no `js/form-export.js` wired). Found and fixed a real bug this
  surfaced: `advance-statement-about-care`'s "Remove person" button
  queried a `.btn-remove` class its template never set (it had
  `data-variant="remove"` instead, matching no fleet convention), so the
  query returned `null` and calling `.addEventListener` on it crashed the
  wizard's re-render the moment that section had any row.

### Changed

- **`formexamples.github.io` refactored onto the Lily Design System**,
  via the published npm packages rather than a vendored local copy (the
  site previously carried none of Lily at all — plain Tailwind CSS with
  a hand-rolled dark-mode toggle): `lily-design-system-svelte-theme-picker`,
  `-text-size-picker`, and `-share-picker`. Every component moved from
  Tailwind `dark:` variants to a small, hand-authored `--color-base-*` /
  `--color-primary*` token set (`static/themes/{light,dark}.css`,
  `$lib/config/themes.ts`) matching the same `data-theme` contract every
  form's `front-end-with-svelte` uses — not a copy of Lily's ~20 KB-per-
  theme component stylesheet, which this Tailwind-utility site has no use
  for. Every theme is preloaded (one `<link>` per `$lib/config/themes.ts`
  entry, emitted from the root `+layout.svelte`), so the picker's runtime
  switch is pure `data-theme` attribute mutation, never a stylesheet
  fetch. `SharePicker` wires LinkedIn/Mastodon/Bluesky/Reddit share-intent
  URLs plus copy-link, titled from a new `page.data.title` convention
  (`+page.ts` per route, typed via `src/app.d.ts`) so a page's tab title
  and its shared title can never drift apart. No `LocalePicker` — the
  site has no translated content, so wiring one would be decorative.
  Also fixed: the home/architecture/tech-stacks/get-started pages still
  described a retired architecture (116 forms, a split
  `front-end-form-with-*`/`front-end-dashboard-with-*` layout,
  dashboards on the previous data grid, `full-stack-with-loco-tera-htmx-alpine/`) rewritten to the
  current 355-form / `front-end-with-html` + `front-end-with-svelte` +
  `back-end-with-axum` reality; and `scripts/generate-forms-data.ts`
  listed *any* directory under `forms/` (picking up `doc/`, `fhir/`,
  `lily-spec/`, `lily-svelte-spec/` as 4 bogus entries on the public
  Forms page) rather than requiring an `index.md`.
- **Node 22 → 26 fleet-wide** (`ci.yml`'s `svelte` and `e2e` jobs;
  `deploy-formexamples.yml`), plus the doc/skill prose that names the
  CI-pinned version (`CONTRIBUTING.md`, `INSTALL.md`,
  `form-examples-maintainer-skill/SKILL.md`). Node 26 (first released
  2026-04) is Current, not yet LTS (expected 2026-10). See "Fixed" above
  for the one real fallout (`estimated-glomerular-filtration-rate-calculator`
  personas) and its regeneration.
- `deploy-formexamples.yml` was pinned to Node **20** — a full major
  behind `ci.yml`'s Node 22 — and unnoticed because nothing exercises it
  except an actual push-to-`main` deploy. Bumped straight to 26 with
  everything else, closing the gap rather than landing on 22 first.
- **`ci.yml`'s `drift` job — the one that runs `bin/test-personas` and
  `bin/test-engines` — had no `actions/setup-node` step at all.** Despite
  CONTRIBUTING.md and the maintainer skill both describing "the CI-pinned
  Node version" for regenerating personas, that job ran on whatever Node
  `ubuntu-latest` happens to ship preinstalled — never actually pinned by
  this repo, and exactly the kind of floating dependency that produces a
  silent Math.pow()/sqrt() ULP drift like the one just fixed above. Added
  an explicit `actions/setup-node@v7` pin (Node 26, matching every other
  job) so "the CI-pinned version" is now true rather than aspirational.
- While bumping the deploy workflow, found `formexamples.github.io` was
  carrying two competing lockfiles: `package-lock.json` (the deliberate,
  actively-maintained one — confirmed as `deploy-formexamples.yml`'s real
  `npm ci` input by the Dependabot-triage fix above) and a `pnpm-lock.yaml`
  + `pnpm-workspace.yaml` pair added incidentally by the fleet-wide
  Aug-15 "Update Svelte" commit (which otherwise only touched forms'
  `front-end-with-svelte/`), never wired into any script or workflow, and
  itself broken — `pnpm-workspace.yaml` still held the unfilled
  `allowBuilds.esbuild: set this to true or false` template placeholder
  the same bug `bin/svelte-pnpm-workspace-fix` fixes fleet-wide for forms
  (a tool whose target glob doesn't reach this directory). Deleted the
  orphaned pnpm pair; `package-lock.json` remains the single lockfile,
  regenerated under Node 26 to pick up the three
  `lily-design-system-svelte-*` picker packages from the theming
  refactor above.

## [1.0.0] - 2026-08-26

First tagged release. Everything below happened before any release existed;
this section gathers the `[Unreleased]` history that shipped as v1.0.0.

### Added

- `#![forbid(unsafe_code)]` on every crate root in every form's
  `back-end-with-axum/` — the library, the `-cli` binary, the `migration`
  library, and the integration-test target — 1,412 crate roots across 355
  crates. Nothing in these crates needs `unsafe`, and `forbid`, unlike `deny`,
  cannot be reopened by a later inner `allow`.
- `bin/axum-forbid-unsafe`, the tool that applies and gates the above, with
  `--check` wired into the CI drift job. Every form's generated
  `back-end-with-axum-setup` script now calls it as its final step, so a newly
  scaffolded crate arrives with the attribute already in place.
- Repository-level special files for public repositories: `AI_STATEMENT.md`,
  `BENCHMARKS.md`, `CHANGELOG.md`, `CODEOWNERS`, `COMPARISONS.md`,
  `GOVERNANCE.md`, `INSTALL.md`, `MAINTAINERS.md`, `NEWS.md`, and `SECURITY.md`,
  per [`spec/special-files-for-public-repos/`](spec/special-files-for-public-repos).
- SPDX identification in `LICENSE.md`, and richer metadata in `CITATION.cff`.

### Changed

- `CONTRIBUTING.md` gained the ways to contribute that are not code.

### Added

- CI now runs every repo-internal verify gate (ten were missing), a
  changed-forms detection job that narrows the Rust/Svelte matrices to
  touched forms on pushes and PRs (full fleet nightly), a weekly cargo-deny
  advisories sweep over every crate's lockfile, `workflow_dispatch`, npm
  caching, and Dependabot for Actions, the site, and the E2E harness.
- `bin/test-vendored-uniformity` — proves the vendored theme catalogues and
  Lily Svelte helpers are byte-identical across all 355 forms (the
  CI-checkable half of the checkout-reading sync tools' invariant).
- Personas for `medical-records-release-permission` (complete and valid;
  nearly-complete on three missing signature/acknowledgement fields — and
  a correction recorded in the persona file itself: the engine's
  completeness and validation labels are not fully independent axes,
  since missing required fields populate the same firedRules list format
  errors do; complete-but-minor-issues on malformed emails and an
  end-before-start authorization period). This is the second of the 4
  forms unblocked by the form-validator.js loader fix above.
- Personas for `employee-onboarding-checklist` (complete, low risk; a
  critical DBS-not-started case regardless of otherwise-high completion; a
  high-risk case on unsatisfactory references and a pending DBS) and
  `first-aid-training-checklist` (pass with every criterion met;
  needs-development right at the 2-deficiency boundary; fail on missed
  tourniquet application and anaphylaxis recognition).
- Personas for `general-practitioner-referral-letter` (routine complete at
  10/10 mandatory; an NG12 two-week-wait whose conditional fields grow the
  mandatory set to 13/13; an urgent referral missing its urgency reason)
  and `history-and-physical-examination` (complete CAP clerking; a partial
  thunderclap-headache clerking with red flags and a plan; a stalled 04:05
  clerking held incomplete by both blocking rules).
- Personas for `medical-error-report` (wrong-patient near miss at low risk;
  a three-day anticoagulant overdose at moderate with candour completed; an
  ABO-incompatible transfusion at critical with candour outstanding) and
  `child-safeguarding-referral` (consented neglect referral at standard; a
  same-day disclosure at urgent on the seeking-consent-increases-risk
  basis; an immediate-danger referral graded emergency while failing three
  of six mandatory rules).
- Personas for `soap-note` (complete home-managed tonsillitis with
  safety-netting; COPD phone consult missing safety-netting; a septic home
  visit with Assessment and Plan never written, firing six flags) and
  `nursing-care-plan` (complete two-problem RLT plan; high falls risk
  assessed-but-not-actioned; a 03:00 skeleton plan at 0%).
- Personas for `partogram` (1 cm/h progress exactly on the WHO alert line;
  alert-line crossing with meconium; six hours of arrest crossing the action
  line with maternal fever and fetal tachycardia) and
  `post-anaesthesia-care-unit-record` (Aldrete 10 + PADSS 10 street-fit;
  Aldrete 9 held not-ready by the SpO2 gate; slow emergence at Aldrete 3).
- Personas for `who-surgical-safety-checklist` (clean completed case; the
  three managed-risk informational flags; a lapsed evening case firing all
  seven discipline flags) and `emergency-department-triage-note` (the
  engine's only Level-5 presentation; cardiac chest pain at Level 2; a
  shocked GI bleed at Level 1 with NEWS2 15).
- Personas for `inpatient-clinical-note` (complete stable ward round;
  NEWS2-7 sepsis deterioration; sparse overnight entry exercising the
  acuity-override-with-reason path) and `medical-operation-note` (routine
  lap chole; open conversion with unplanned HDU step-up; a critical case
  with intra-operative arrest, retained-swab never event, and count
  discrepancy).
- Personas for the flagship `cardiology-request` / `cardiology-response`
  pair: routine-accept, urgent typical-angina, and an emergency ACS
  escalation on the request; no-abnormality, HFrEF (EF 32%), and an
  uncommunicated critical aortic-stenosis result on the response.
- Personas for the entire `*-waiting-list-card` family (56 forms; fleet
  total 109 → 181 verified): three clinically coherent RTT scenarios each —
  routine P4 within target, urgent P2 approaching target with an interpreter
  flag, and a P3 52-week long-wait breach with harm-review and
  missing-appointment flags. `bin/test-personas` gained an optional
  per-persona `options` object passed as the grader's second argument, so
  clock-derived engines pin `todayIso` and the recorded oracle cannot rot.
- GitHub issue templates (defect; clinical-correctness, which requires a
  citation against the published instrument; contact links routing security
  reports to SECURITY.md's private path) and a pull-request template carrying
  the spec-first checklist and the `AI_STATEMENT.md` §10 disclosure section.
- GOVERNANCE.md documents the intended repository settings (branch
  protection, required checks, why review-requirement stays off at bus
  factor one) and a 5-step release runbook; repo topics set from NEWS.md's
  fact sheet.

### Merged

- The `glp1-frailty-perioperative-management` branch: GLP-1 receptor-agonist
  perioperative management (hold-per-guideline, gastric POCUS, full-stomach
  precautions, `F-GLP1-ASPIRATION-RISK`) and expanded Fried-frailty fields
  for `perioperative-optimization` and
  `pre-operative-assessment-by-clinician` — SQL through representations,
  both front-ends, Loco migrations, and the engines. Merged with the
  post-fork conventions applied (SvelteKit 3 `#lib` alias, `.js` import
  extensions, prettier); all gates and builds green; personas extended and
  re-verified.
- The `oxford-spelling-repo-wide-sweep` branch, by re-application rather
  than merge: the branch's 237-word `-ise` → `-ize` mapping was extracted
  from its diff and re-applied to current prose (1,656 files), protecting
  code spans and the spec's keep-list.

### Changed

- The fleet `deny.toml` policy tracks the loco-rs 1.1 dependency tree:
  RUSTSEC-2023-0071 (rsa Marvin attack, no fixed release; unreachable here —
  JWT auth is HMAC HS256) ignored with the reasoning stated, and the four
  stale 0.16-era ignores dropped.
- Every Loco crate bumped loco-rs 1.0.1 → 1.1.0 and uuid 1.24 → 1.25,
  lockfiles refreshed; fleet-verified with `cargo check --all-targets` on all
  355 crates (355/355 PASS) before committing.
- The clippy pedantic debt in the 8 strict-header crates cleared (~140
  findings fixed or given scoped, justified allows); all 8 now pass
  `clippy --all-targets -- -D warnings`.

### Fixed

- The formexamples.com Pages deploy: `package-lock.json` regenerated after
  the Svelte/Vite bump left it inconsistent (npm ci refused); the first
  Dependabot cycle's ten bumps applied (site packages + workflow actions).
- The headless engine oracle, broken fleet-wide since the 2026-07 ES-modules
  conversion: `bin/lib/engine-loader.js` now loads ES-module engines with real
  dynamic `import()` (temp dir + `{"type":"module"}`, merged exports; classic
  vm fallback kept), skips the vendored header-control helpers whose
  module-scoped `STORAGE_KEY` collided, and `bin/test-engines` shares the lib
  instead of an inlined duplicate. `bin/test-engines`: FAIL 355 → PASS 279 /
  SKIP 76 / FAIL 0; `bin/test-personas`: FAIL 109 → PASS 109 with a zero-diff
  `--update` (the ESM path reproduces the recorded oracle byte-identically).
- `bin/es-modules-refactor` no longer reports pure-whitespace drift on the 36
  HTML front-ends formatted at 8-space indent: the emitted script block now
  matches the file's own indentation.
- Lily snapshots re-pinned to upstream `e05a138e6` and the theme catalogues
  re-synced fleet-wide (the unwired date-time-picker's
  `:disabled` → `[data-disabled]` selectors); two divergent `locales.ts`
  canonicalized. All Lily drift gates green.
- `#![warn(clippy::clippy::pedantic)]` — a doubled path segment, and therefore
  an unknown lint that did nothing — corrected to `#![warn(clippy::pedantic)]`
  in the three crates carrying it (`architecture-decision-record`,
  `inpatient-clinical-note`, `medical-operation-note`), matching the five
  rustdoc'd crates that already had the correct spelling.

## 2026-08 — loco-rs 1.0, schema fidelity, five new full-stack forms

### Added

- Five new forms built to full-stack depth (cataract diagnostic evaluation,
  health screening questionnaire, hernia diagnostic evaluation, hip replacement
  surgery evaluation, knee replacement surgery evaluation): spec, SQL, both
  front-ends, and a Loco crate each.
- [`spec/oxford-spelling/`](spec/oxford-spelling) — the repository's prose
  spelling standard (`en-GB-oxendict`).
- `bin/loco-migration-defaults`, `bin/loco-migration-nullability`, and
  `bin/loco-rs-1-migration`, each with a `--check` drift gate.

### Changed

- Every Loco crate migrated from loco-rs 0.16 to 1.0.1: the `auth_jwt`/`bg_pg`
  feature rename, and every `id`/`*_id` moved `i32` → `i64` to match 1.0's
  `BIGINT` primary keys.
- Lily Svelte helper components re-vendored, clearing the fleet-wide
  accessibility and state warnings they had been emitting.

### Fixed

- Column defaults from each form's `sql/` mirrored into its Loco migration; the
  scaffold generator cannot express defaults, so the back-end schema had been
  silently disagreeing with its own source of truth.
- Column nullability restored across migration, entity, and controller `Params`
  together. Loco has no nullable-unique column type, so `StringUniq` had forced
  nullable UNIQUE columns such as `united_kingdom_nhs_number` to `NOT NULL
  UNIQUE` — which admits exactly one row without the identifier, the rest
  colliding on the empty string. Uniqueness is now an explicit unique index.
- The `sv migrate sveltekit-3` codemod's fleet-wide `themesUrl` mistake.

## 2026-07 — route layouts, gates, and front-end modernization

### Added

- The SQL apply gate (`bin/test-sql-apply`): every form's numbered migrations,
  applied in order to a fresh scratch Postgres.
- Per-form `llms.txt`, `CHANGELOG.md`, and `examples/` (a filled-form JSON
  fixture plus a FHIR R5 Bundle), each with its generator and `--check` gate.
- Authored personas per form, cross-checked against engine output.
- A `/` welcome page in every Svelte front-end.
- `localStorage` autosave in the HTML wizards.
- The Lily header controls — theme, locale, text size, share — plus the vendored
  date-time picker, across both front-end stacks.
- `cargo deny` supply-chain policy per Loco crate, generated and gate-checked.

### Changed

- Route layouts settled: Loco crates under `back-end-with-axum/src/<snake>/`,
  Svelte routes nested under `src/routes/<form-kebab-case>/`.
- Every HTML front-end converted from classic `window.<Namespace>` scripts to
  native ES modules, with `spec/es-modules.md` and a `--check` gate.
- Form front-ends made fully scrollable: the fixed and sticky header and footer
  are gone.
- All Loco crates rebuilt to the relational gold layout: one migration and one
  entity per SQL table.
- `sql-migrations/` renamed to `sql/` everywhere, and the SQL-derived generators
  modernized to read it.
- The Lily HTML and Svelte helpers renamed `*-chooser` → `*-picker`, tracking
  upstream.

### Fixed

- A class of broken submits that rendered a 404 instead of the report, plus the
  single-page-wizard smoke gate that now catches it.
- 61 forms missing from `forms.tsv`; 81 stale Loco setup scripts; several stale
  FHIR example bundles.

## 2026-06 — one back-end design, one front-end per stack

### Changed

- Every form's back end migrated to the canonical Loco + SeaORM + PostgreSQL
  JSON API, replacing the earlier Tera/HTMX/Alpine full-stack approach.
- Postgres-only background queue, plus OpenTelemetry and a Prometheus `/metrics`
  endpoint, standardized across every crate.
- Every form's Svelte front-end consolidated into `front-end-with-svelte/`.
- Directory reorganization: `spec.md` → `spec/index.md`, `xml-representations/`
  → `xml/`, `fhir-r5/` → `fhir/r5/`.
- Every Loco crate documented to satisfy `deny(missing_docs)`.

## 2026-05 — the Lily Design System rollout

### Added

- The Lily Design System class contract for both front-end stacks, with pinned
  upstream snapshots under `forms/lily-spec/` and `forms/lily-svelte-spec/` and
  the `--check` detectors that keep every form on it.
- The `formexamples.com` site, built from `formexamples.github.io/` and deployed
  by GitHub Pages.

### Changed

- Every form's HTML and Svelte front-end refactored onto the Lily contract, and
  the canonical Lily UI components promoted over the legacy per-form ones.

## 2026-04 — the generator pipeline

### Added

- The generators that derive XML + DTD, FHIR R5, and the Loco scaffold script
  from each form's SQL, and `bin/test-form` to validate a form's structure.

### Changed

- Multi-step forms replaced by the single-page, all-in-one wizard that is now
  the rule.
- SQL and the generators refactored to per-entity files.

## 2026-03 — first commit

### Added

- The repository, the `forms/<slug>/` layout, `bin/create-form`, and the first
  forms: advance decision to refuse treatment, advance statement about care,
  allergy assessment, and others.
