# Questions for clinical review

The scoring corrections of 2026-12-23 (audit of 2026-12-22, A16 to A19, kept in git history) follow
published methods where one could be read. **No clinician has checked them.** This page
lists what a clinician, or the maintainer, still needs to decide. Each form's
`spec/index.md` gives its rules and sources. Take a line off when it is decided, and
record the decision in that form's spec.

## Choices made while fixing the 2026-12-31 audit

The [2026-12-31 audit](audits/2026-12-31.md) found wrong or missing rules. The fixes
needed these choices, which no clinician has checked. Nor has any clinician checked the
cases in each form's `examples/reference-cases.json`, which an AI tool worked from the
publications.

| Form | Question |
| --- | --- |
| `mascc-febrile-neutropenia-risk-index` | Review [when hypotension or severe illness excludes the outpatient band](../forms/mascc-febrile-neutropenia-risk-index/spec/index.md) (ASCO/IDSA 2018), whatever the MASCC total. |
| `ideal-and-adjusted-body-weight-calculator` | Confirm the [band for actual weight below ideal weight](../forms/ideal-and-adjusted-body-weight-calculator/spec/index.md) and the warning below 152.4 cm. |
| `ankle-brachial-pressure-index-calculator` | The [band limits](../forms/ankle-brachial-pressure-index-calculator/spec/index.md) were left as they were at 0.90. ACC/AHA calls 0.90 itself abnormal. Which should the form follow? |
| `warfarin-time-in-therapeutic-range-calculator` | Time in range is a [percentage of results in range](../forms/warfarin-time-in-therapeutic-range-calculator/spec/index.md), not the Rosendaal method. Is that acceptable? |
| `united-kingdom-deprivation-of-liberty-safeguards-request` | Review the [assessment after the Supreme Court judgment of 2 June 2026](../forms/united-kingdom-deprivation-of-liberty-safeguards-request/spec/index.md) and the older band codes it keeps. |
| `united-states-polst-portable-medical-orders` | “Not discussed” was not added where the [form](../forms/united-states-polst-portable-medical-orders/spec/index.md) lacked it. Should it be? |
| `phq-9-depression-scale` | The [minimal and mild bands](../forms/phq-9-depression-scale/spec/index.md) are withheld when item 9 is above 0. Confirm. |
| `united-kingdom-personal-independence-payment-assessment` | Saved answers of the older value 8 are still accepted. See the [descriptor points](../forms/united-kingdom-personal-independence-payment-assessment/spec/index.md). |
| `paediatric-early-warning-score` | Its age bands and thresholds are the form's own, so [`instruments.md`](instruments.md) no longer calls it a published method. Should it follow the national chart? |
| `rockall-score-for-upper-gastrointestinal-bleeding`, `modified-early-warning-score` | A low total with shock is now reported as intermediate, and with reduced consciousness as medium. Neither publication says so. Confirm. |
| `curb-65-pneumonia-severity-score`, `grace-score-for-acute-coronary-syndrome` | A low total with shock (or new confusion for CURB-65; cardiac arrest or heart failure for GRACE) is now reported as intermediate. Neither publication says so. Confirm. |
| `curb-65-pneumonia-severity-score` | A low diastolic pressure alone is now flagged at medium priority, not high. |
| `national-early-warning-score-2`, `quick-sequential-organ-failure-assessment`, `sequential-organ-failure-assessment` | A "low" or "lower" band can still appear beside a high-priority flag, because it is the published band. Should it? |
| All forms | [`unread-answers-baseline.tsv`](../etc/unread-answers-baseline.tsv) lists the answers no engine reads. Should any of them count? |
| 23 forms with a clinician role | Personas recorded a role the form does not offer. `nurse` became `nurse-practitioner` and `pharmacist` became `other`. Should the forms offer those roles instead? |
| `endoscopy-test-result`, `pregnancy-ultrasound-test-result` | Sedation, biopsy and gestation answers are recorded but do not change the grade ([endoscopy](../forms/endoscopy-test-result/spec/index.md), [ultrasound](../forms/pregnancy-ultrasound-test-result/spec/index.md)). Should they? |
| `difficult-airway-lemon-assessment` | The [points follow Reed 2005](../forms/difficult-airway-lemon-assessment/spec/index.md), but the band cut-offs are the form’s own, and obesity, which is not a Reed item, only prevents a low band. |
| `estimated-due-date-and-gestational-age-calculator` | Confirm the [45-week ceiling](../forms/estimated-due-date-and-gestational-age-calculator/spec/index.md), which is the form’s own limit. |
| `mid-parental-target-height-calculator` | The same extreme height limits apply to both sexes. No source was found for separate ones. |
| `united-kingdom-driver-and-vehicle-licensing-agency-d4-form` | Review the [scoring of the new diabetes question](../forms/united-kingdom-driver-and-vehicle-licensing-agency-d4-form/spec/index.md). The points are the form’s own. |
| every form with a number field | Both front ends now refuse a number outside its field’s limits. The limits are plausibility choices, not clinical ranges. Are any still too tight or too loose? |

## Look at these first

| Form | Question |
| --- | --- |
| `bronchoscopy-test-result` | Review [bleeding alerts and limited studies](../forms/bronchoscopy-test-result/spec/index.md). Both bleeding fields trigger the same alert because the form has no severity field. Confirm the follow-up for hypoxia or an unspecified complication. |
| `blood-cross-match-test-result` | Review the [unit requirements and alerts](../forms/blood-cross-match-test-result/spec/index.md), particularly electronic issue, incomplete group-and-screen reports, positive screens and reported status overrides. The example cannot authorise issue. |
| `biopsy-test-request` | Confirm the [booking requirements](../forms/biopsy-test-request/spec/index.md), including the four existing site exemptions and which administrative fields may be omitted. |
| `biopsy-test-result` | Review [margin applicability and specimen limitations](../forms/biopsy-test-result/spec/index.md), particularly the follow-up for a reported malignancy on an inadequate specimen. |
| `hypertension-review` | Review the [precedence of partial home readings](../forms/hypertension-review/spec/index.md) when the clinic pair is below target, including uncertainty about the target. |
| `ambulatory-blood-pressure-test-result` | Review the [example alert and adequacy rules](../forms/ambulatory-blood-pressure-test-result/spec/index.md). The form lacks the waking reading count and clinical signs needed to apply all NICE criteria. |
| `bowel-cancer-screening-with-faecal-immunochemical-test` | Confirm the [example threshold and incomplete-result handling](../forms/bowel-cancer-screening-with-faecal-immunochemical-test/spec/index.md) in light of [NHS England’s threshold change](https://www.england.nhs.uk/2026/01/nhs-detect-prevent-thousands-more-bowel-cancers-more-sensitive-screening/). Review how to handle a raised reading while adequacy is unknown and whether an outstanding assay should trigger a repeat kit. |
| `paediatric-early-warning-score` | Review the [two concern triggers](../forms/paediatric-early-warning-score/spec/index.md) and what to record when a carer is unavailable. The example uses one medium override for a “Yes”. The [national chart](https://www.england.nhs.uk/wp-content/uploads/2023/11/pews-observation-and-escalation-chart-1-4-years-updated.pdf) distinguishes several levels of concern. |
| `substance-abuse-assessment` | Review the [separate current and past questions](../forms/substance-abuse-assessment/spec/index.md) and safety response. The combined severity is a substance use example and must not be used to predict suicide or self-harm. |
| `diabetes-eye-screening` | Review how to resolve contradictory grades on an eye explicitly marked ungradable. The [example](../forms/diabetes-eye-screening/spec/index.md) ignores that eye's R grade in the pathway but retains safety flags. Confirm the routing for one ungradable eye against the [NHS pathway](https://www.gov.uk/government/publications/diabetic-eye-screening-care-pathway/diabetic-eye-screening-des-care-pathway). |
| `prenatal-assessment` | Review the [gestational boundaries and optional measurements](../forms/prenatal-assessment/spec/index.md) against the [NICE antenatal schedule](https://www.nice.org.uk/guidance/ng201/resources/schedule-of-antenatal-appointments-pdf-9204300829). The weights and bands are specific to this example. |
| `organ-donation-assessment` | Review the [signals that recipient matching has started](../forms/organ-donation-assessment/spec/index.md) and the three compatibility fields required together. Which organ-specific measurements should be mandatory? Intended organs are currently free text. |
| `blood-donation-assessment` | Review the [conditional questions](../forms/blood-donation-assessment/spec/index.md) and optional pressure, pulse and temperature readings. The example uses recorded sex to decide when to require pregnancy answers. Confirm the age boundary for a first-time donor, since it flags age 65 but defers above 65. |
| `newborn-and-infant-physical-examination` | Review the [required observations](../forms/newborn-and-infant-physical-examination/spec/index.md) for the two screening windows. The example requires both hip risk answers, treats pulse oximetry as optional and leaves applicability pending for missing sex. Confirm how the form should handle a recorded indeterminate sex. |
| `parkland-formula-for-burns` | Just before 8 hours the formula gives an unsafe rate: 3,200 mL with 6 minutes left is 32,000 mL/h. No published cap was found, so none was added. Should the rate be withheld near the end of the window? |
| `hernia-diagnostic-evaluation` | A reducible femoral hernia can still grade "routine, watchful waiting". |
| `blood-test-result` | Confirm the [specimen quality rules](../forms/blood-test-result/spec/index.md) for individual analytes. An extreme value such as potassium 7.1 does not trigger an alert on its own. The reporter must tick critical or select critical status. Which locally authorised limits, if any, should the example use? |
| `gastroenterology-assessment` | Dysphagia or rectal bleeding alone scores "Minimal", beside a high-priority flag. Melaena, haematemesis, anaemia, a mass and FIT are not asked about. |
| `contraception-assessment`, `birth-control-assessment` | These use UKMEC 2016 (amended 2019). UKMEC 2025 replaces it and differs, for example on DMPA after VTE and on family history of VTE. Review how [birth control](../forms/birth-control-assessment/spec/index.md) handles missing postpartum intervals and smoking answers when age is unknown. |
| `qrisk3-cardiovascular-disease-risk-score`, `heart-health-check` | Maintainer: the QRISK3 algorithm has its own licence. Until that is settled, both forms collect the inputs, give no percentage and link to qrisk.org. |

## Heart and circulation

- **PREVENT**: the form applies 5%, 7.5% and 20% to total cardiovascular risk. Newer guidance may use other cut-offs on ASCVD risk. The statin flag depends on this.
- **Framingham**: the percentage still shows for a patient outside the score's age range, or with coronary disease or diabetes, beside a high-priority flag. Framingham and PREVENT do not flag an unanswered history of heart disease.
- **SCORE2-Diabetes**: the target-organ-damage thresholds, the upper age limit, and counting heart failure and TIA as established disease.
- **GRACE**: the strategy text does not cover STEMI.
- **CHA2DS2-VASc**: a woman scoring 2 follows NICE (offer anticoagulation). ESC 2020 says consider.
- **HAS-BLED**: the alcohol and TTR cut-offs were not checked at source.
- **Heart failure and cardiology forms** use example risk rules. Review
  [cardiology](../forms/cardiology-assessment/spec/index.md) handling of
  conflicting heart attack history, exercise tolerance and positive
  diagnostic findings when the procedure answer is missing. Confirm which
  [cardiology response](../forms/cardiology-response/spec/index.md) advice
  should remain visible with missing management or follow-up and whether
  the example LVEF thresholds apply to the intended population.
- **`cardiac-stress-test-result`**: a positive test with no recorded finding is graded by its Duke score, by the form's own rule: low risk is minor (cardiology follow-up within 6 weeks), and intermediate risk is moderate (further imaging within 2 weeks). Are these right? A negative test with an intermediate-risk Duke score can still be graded normal. Review the [example treadmill rule](../forms/cardiac-stress-test-result/spec/index.md) for a negative test below 85% of predicted maximum heart rate, including how to account for medication and effort.
- **Cardiology request**: palpitations alone raise nothing.

## Before surgery and travel

- **Pre-operative and pre-anaesthesia forms**: the second published STOP-BANG route to high risk (two STOP items plus male sex, BMI over 35 or a large neck) is missing, so some patients show as moderate. No ASA rule covers eGFR below 30 without dialysis, uncontrolled asthma or mild COPD. An ASA override does not change the overall risk.
- **`pre-operative-assessment-by-patient`**: a pacemaker grades ASA II. ASA's own examples say III.
- **`medical-information-form-for-air-travel`**: the haemoglobin limit is 7.5 g/dL (CAA). A copy of the IATA manual says 8.5.
- **`medical-operation-note`**: blood loss over 30% of blood volume has no rule.
- **`bone-marrow-donation-assessment`**: deferral for pregnancy is documented, but never asked about.
- **`allergy-assessment`**: the levels and weights are the form's own.

- **`perioperative-optimization`**: the fewest answers each domain needs before "ready" were chosen here (table in its spec §4).

## Kidney, liver and blood

- **eGFR**: CKD-EPI 2021, or 2009 without ethnicity as UK advice says? The stage still shows, with a warning, when kidney function is not steady.
- **CKD review**: a diabetic patient at 135/85 with ACR 15 is "at target". The eGFR below 30 referral flag is KDIGO's, not NG203's.
- **Child-Pugh**: the separate bilirubin limits for cholestatic disease are not included.
- **Corrected calcium**: the 0.02 factor and the 2.20 to 2.60 range rest on secondary sources. Is high priority right for an uncorrected total below 1.9?
- **Haematology**: ranges, critical limits and bands are the form's own. One haemoglobin range serves both sexes, so anaemia in men at 12 to 13 g/dL is missed.
- **`blood-cross-match-test-result`**: a cross-match with special requirements still says "issue compatible units".

## Emergency, children and maternity

- **Bhutani**: the percentile lines were read second-hand. Check them against the 2004 paper. The NICE table says ">" and its text "at or above"; the form uses "at or above".
- **Triage note**: no published rule maps GCS to a triage level. Levels 4 and 5 are always withheld under 16, because the form has no paediatric score.
- **SOFA**: is the rising-score flag right against an assumed baseline of 0? Vasopressors other than those listed score nothing.
- **Stroke**: there is no flag for late thrombectomy. An NIHSS item cannot be marked untestable.
- **ROSIER**: blood glucose is required before "stroke unlikely".
- **Apgar**: the bands describe the 5-minute score, but the form uses them at every time.
- **Parkland**: adult formal fluid starts at 15% here; EMSB says 20%. Child maintenance fluid is mentioned, not calculated.
- **PEWS and MEWS**: the thresholds are the form's own (PEWS), or differ from the paper's (MEWS medium band).
- **Inpatient note**: an entered NEWS2 total beats a higher one worked out from the recorded values. New confusion with ACVPU "Alert" raises nothing. Critical at 9 is the form's own threshold.
- **Fluid balance**: the limit of 1,000 mL either way in 24 hours is the form's own.
- **Newborn blood spot**: England now screens for a tenth condition (HT1), which the form does not record.
- **Paediatric assessment**: its documentation uses the 0.4th centile, its engine the 3rd.
- **Prenatal**: the Edinburgh cut-off is 13. A 2020 review found 11 or more best balanced.
- **Partogram**: the WHO 2020 Labour Care Guide replaces the partograph.

## Mental health and questionnaires

- **PHQ-9**: `seasonal-affective-disorder-assessment` fills one or two blank items with the mean. `mental-health-assessment` gives no score, because the blank item could be the one on self-harm. Choose one.
- **AUDIT-C**: cut-offs differ between forms (3 for women, 4, 5). UK guidance uses 5 for everyone.
- **C-SSRS**: high lethality as a High trigger is the form's own rule.
- **AQ-10**: the adult version is used for the child and adolescent groups too.
- **EPDS**: the anxiety subscale cut-off is unverified.
- **SPAQ**: a diagnosis also needs a severity question the form does not ask.
- **PCL-5**: the National Center suggests 31 to 33; the form uses 33.
- **MMSE**: maintainer: the instrument is copyrighted. Check the licence.
- **Learning disability**: the cut-offs are the form's own, and a fully independent person still grades "mild".
- **Zarit, NPI, CMAI**: sources differ on some bands; the CMAI bands are the form's own.

## Musculoskeletal, skin and function

- **Fall risk**: the Critical band is the form's own. NICE NG249 does not rely on fall-risk scores. Review [fall risk](../forms/fall-risk-assessment/spec/index.md) requirement for `hasFallenInPastYear` (and `mostRecentFallInjurious` / `recurrentFallsWithInjury` when a fall occurred) before reporting `low` risk.
- **mJOA**: 17 of 17 reads "Mild myelopathy", because the bands come from an 18-point version.
- **Waterlow**: medication scores 4, where the card says "up to 4".
- **Diabetic foot**: high risk goes to the multidisciplinary team; NG19 says the foot protection service.
- **HSE stress tool, COPM, FMS, ESAS totals**: some bands are the form's own, or the tool is meant for groups.
- **Dental**: the DMFT groups are the form's own. Use 28 teeth or 32?

## Tests, imaging and screening

- Review the [coagulation example](../forms/coagulation-test-result/spec/index.md)
  for assay-specific reference ranges, minimum evidence for isolated APTT
  prolongation and the example DIC pattern.
- Confirm which [colonoscopy request](../forms/colonoscopy-test-request/spec/index.md)
  checks apply to surveillance referrals, particularly FIT. Review the example
  red-flag combinations and medication review prompts. The form cannot
  determine whether a specific antithrombotic should be interrupted.
- Review [colonoscopy results](../forms/colonoscopy-test-result/spec/index.md)
  handling of procedural bleeding or other complications without mucosal
  abnormality (`inconclusive` vs `abnormal`) and polyp evidence inferred from
  positive polyp count, size, or polypectomy when `polypsFound` is unticked.
- Review [cytology results](../forms/cytology-test-result/spec/index.md)
  requirement for a negative HPV result before routine cervical recall and
  precedence of raised abnormal findings over unsatisfactory adequacy or
  non-diagnostic category codes (`Thy1`, `C1`).
- Review [DEXA requests](../forms/dexa-bone-density-test-request/spec/index.md)
  requirement for `pregnancyStatus` and a prior DEXA date before booking or
  clearing low radiation dose, and confirm whether FRAX should remain required
  for all indications.
- Review [echocardiogram results](../forms/echocardiogram-test-result/spec/index.md)
  handling of `normalStudy` confirmation, numeric bounds (`LVEF`, `LVIDd`,
  `PASP`), and precedence of abnormal findings over poor acoustic quality.

- Review [eye prescription](../forms/eye-prescription/spec/index.md) requirement
  for cylinder `axisDegrees` whenever a non-zero cylinder is prescribed, and for
  patient `birthDate`, `issueDate`, and `expiryDate` before reporting `simple`
  prescription complexity.
- Review [HLA disease association requests](../forms/medical-human-leukocyte-and-disease-association-request/spec/index.md)
  requirement for a recorded EDTA `sampleVolumeMl` (`R-ID-VOL-02`, caution) and
  `completenessPercent === 100` before recommending `accept`.
- Review [microbiology culture results](../forms/microbiology-culture-test-result/spec/index.md)
  requirement for `specimenType` and `findingsNarrative` before reporting
  `normal`, and withholding `abnormalitySeverity` (`indeterminate`) on
  `inconclusive` reports.
- Review [MELD score](../forms/model-for-end-stage-liver-disease-score/spec/index.md)
  requirement for `bilirubinUnit`, `creatinineUnit`, positive laboratory values,
  dialysis status (`dialysisSessionsPastWeek` and `cvvhd24h` when neither
  confirms dialysis), and `sex` (`female` or `male`) for MELD 3.0 before
  computing a score, while retaining independent safety flags.
- Review [PET scan results](../forms/pet-scan-test-result/spec/index.md)
  requirement for `scanType` before reporting `normal`, and withholding
  `abnormalitySeverity` (`indeterminate`) on `inconclusive` reports.
- Review [lumbar puncture requests](../forms/lumbar-puncture-test-request/spec/index.md)
  requirement for all Axis C mandatory booking fields (`completenessPercent === 100`)
  before recommending `accept`, contraindicating suspected raised ICP whenever
  `ctHeadStatus !== 'done-normal'` (including `'not-required'`), and requiring
  `anticoagulantAgent` / `antiplateletAgent` when ticked.
- Review [lumbar puncture results](../forms/lumbar-puncture-test-result/spec/index.md)
  handling of heavily blood-stained taps (`csfAppearance === 'blood-stained'`
  with `csfRedCellCount > 100,000`) as `inconclusive` (withholding
  `abnormalitySeverity`), treating `cloudy`, `turbid`, and `xanthochromic`
  appearances as abnormal even without checkboxes ticked, and requiring
  `findingsNarrative` and valid non-negative CSF counts/biochemistry before
  reporting `normal`.
- Review [Holter monitor results](../forms/holter-monitor-test-result/spec/index.md)
  precedence preserving abnormal findings over `analysedPercent < 50`,
  withholding `abnormalitySeverity` on `inconclusive` studies, requiring
  `monitorType` and valid `analysedPercent` (`0..100`) and `meanHeartRateBpm`
  (`1..400`) bounds before reporting `normal`, and treating
  `predominantRhythm === 'atrial-fibrillation'` and `symptomRhythmCorrelation`
  as abnormal on Axis A.
- Review [histopathology test results](../forms/histopathology-test-result/spec/index.md)
  precedence preserving confirmed malignancy and other abnormal findings over
  `specimenAdequacy === 'inadequate'`, withholding `abnormalitySeverity` on
  `inconclusive` studies, requiring `specimenType` and `specimenSite` before
  reporting `normal`, and treating structured tumour fields (`tumourType`,
  `histologicalGrade`, `tnmPt`/`tnmPn`/`tnmPm`) as abnormal even when
  `malignancyPresent` is unset.
- Review [hearing test results](../forms/hearing-test-result/spec/index.md)
  handling of `poor` `testReliability` as `inconclusive` (withholding
  `abnormalitySeverity` even when an impression is entered), requiring
  `testType` and valid `-10..130` dB HL pure-tone averages before reporting
  `normal`, and treating non-normal per-ear hearing-loss type or severity
  selections as abnormal even when checkboxes are unset.
- Review [eye vision results](../forms/eye-vision-test-result/spec/index.md)
  requirement for `testType`, `normalExamination` confirmation, valid IOP
  (`0-100 mmHg`), and `retinopathyGrade` before reporting a normal result, plus
  classifying unilateral field defects and `background` retinopathy as abnormal
  without checkboxes ticked.
- **Test-request appropriateness scores** are a local lookup, not published ratings.
- **Test-result forms**: check the list of items each needs before it can say "normal" (each `spec/index.md` §3).
- **Endoscopy request**: the point cut-offs are not validated. Review the
  [endoscopy request](../forms/endoscopy-test-request/spec/index.md) requirement
  for `anticoagulantAgent` when anticoagulation is ticked, withholding blank
  `triageTier` when no acute/2WW rule fires, and querying the referrer whenever
  any Axis C mandatory booking field is missing.
- Review [endometriosis assessment](../forms/endometriosis-assessment/spec/index.md)
  required inputs before reporting `mild` severity (including `cycleRegularity`,
  GI/urinary symptom items unless explicitly absent, and `combinedPillEffective`
  when tried).
- **Nuclear medicine**: eGFR is asked for on every scan. No source was found for that.
- **Cervical screening** needs review of incomplete and conflicting results,
  particularly a positive result outside routine eligibility. The
  [initial-screen example](../forms/cervical-screening/spec/index.md) reads
  the recorded interval. Check surveillance and prior inadequate samples
  against the [NHS England pathway](https://www.gov.uk/government/publications/cervical-screening-care-pathway/cervical-screening-care-pathway).
  Check other forms for fixed three-year overdue warnings.
- **Diabetic eye screening**: R2 goes to 6-month surveillance here. The NHS refers it.
- **Mast cell activation**: the symptom total is the form's own. The multi-system flag fires at 3 systems; the consensus criterion is 2 or more.
- **Hearing aid**: the action table said to follow NICE NG98 was not checked at source.
- **WHO surgical checklist**: some Time Out and Sign Out items may be blank in a "completed" checklist.
- **Audiology**: the engine grades the worse ear with WHO 1991 cut-offs; the documentation says the better ear.
- **Fertility**: NICE NG257 (March 2026) replaces CG156, which the form follows.
- **Genetics**: the Manchester bands and the PREMM5 threshold (5% or 2.5%).
- **COPD**: GOLD 2026 lowers the group E threshold.
- **Respiratory and frailty scales**: the recorded MRC and Clinical Frailty Scale grades are the clinician's, not calculated.

## Work and eligibility

- Review [employee onboarding](../forms/employee-onboarding-checklist/spec/index.md)
  mandatory-item list for `complete` / `low` risk clearance (all 28 core
  checklist items, plus conditional professional-registration verification)
  and confirm whether non-clinical roles should share the same mandatory
  clinical-system and immunisation items.
- Review [endocrinology assessment](../forms/endocrinology-assessment/spec/index.md)
  requirement for `knownDiabetes` before declaring the Glucose axis normal,
  recorded `sex` when interpreting serum testosterone, and rejection of
  negative or non-finite laboratory values as invalid rather than normal.
- Review [expense reimbursement](../forms/expense-reimbursement/spec/index.md)
  policy requiring all Axis B mandatory claim fields (`completenessPercent === 100`)
  and positive line amounts (`> 0`) before `approve` is recommended.
- Review [prescription request](../forms/prescription-request/spec/index.md)
  priority rules elevating unanswered emergency status (`isEmergency`) or
  substitution/dosage-adjustment preferences (`RX-CMP-005`..`RX-CMP-008`) to
  `urgent` with `FLAG-INCOMPLETE-001` instead of defaulting to `routine`.
- Review [tumor marker test result](../forms/tumor-marker-test-result/spec/index.md)
  severity withholding (`abnormalitySeverity: ''`) on `inconclusive` reports
  when the specimen is insufficient.
- Review [ultrasound test request](../forms/ultrasound-test-request/spec/index.md)
  policy requiring `completenessPercent === 100` before `accept` (preserving
  `redirect` on `limited` suitability), raising `F-INCOMPLETE-REQUEST-001`,
  and withholding `triageTier` (`R-TRIAGE-UNSPECIFIED`) when `urgency` is blank
  and no red flag fires.
- Review [urinalysis test result](../forms/urinalysis-test-result/spec/index.md)
  severity withholding (`abnormalitySeverity: ''`) on `inconclusive` reports
  with no abnormal finding.
- Review [UK Lasting Power of Attorney (LP1F)](../forms/united-kingdom-lasting-power-of-attorney-for-financial-decisions/spec/index.md)
  completeness flag (`RequiredDeedDetailsIncomplete`, `high` priority) covering
  donor, attorney-authority, certificate-provider, legal-rights, and submitted
  registration fields.
- **First responder**: "not competent" gives "permanently unfit"; the documentation says temporarily.
- **Semaglutide**: past pancreatitis rules treatment out here; the documentation calls it a caution. Kidney and liver function are not asked about.
- **Blood donation**: the limits were not checked against JPAC.
- **Wells score for PE**: a patient who is unstable but scores low still sees "D-dimer" as the pathway, beside a high-priority flag.
- **Casualty card**: the Mental Health Act flag also fires for "Informal". NEWS2 Scale 2 is not offered.
