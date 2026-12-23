# QRISK3 Cardiovascular Disease Risk Score

A record of the inputs of **QRISK3**, the calculator that estimates an adult's
**10-year risk of a first cardiovascular disease (CVD) event** — coronary heart
disease, stroke, or transient ischaemic attack. The form collects demographic,
lifestyle, comorbidity, and measurement inputs on a single continuous single-page
wizard, checks that QRISK3 is valid for the patient, lists what is missing, and
raises safety flags.

**This form does not calculate the QRISK3 percentage.** It shows no risk
percentage, no risk band, no heart age, and no statin advice. Use the QRISK3
calculator at <https://qrisk.org> with the recorded inputs.

QRISK3 (Hippisley-Cox *et al.*, *BMJ* 2017) is the calculator recommended by
NICE for CVD risk assessment in England and Wales. It refines the earlier QRISK2
by adding chronic kidney disease stages, atrial fibrillation, migraine,
corticosteroid and atypical-antipsychotic use, systemic lupus erythematosus,
severe mental illness, erectile dysfunction, and systolic blood-pressure
variability. Separate models are fitted for women and men. A high score is not a
diagnosis; it identifies people who are likely to benefit from primary
prevention.

## Scope and intended users

- **Setting:** UK primary care — general practice, community pharmacy, NHS Health
  Check, and practice-nurse clinics running structured CVD risk assessment.
- **Users:** general practitioners, practice and community nurses, clinical
  pharmacists, and other clinicians undertaking primary-prevention risk review.
- **Patients:** adults aged **25–84** without established cardiovascular disease,
  assessed for **primary** prevention.
- **Not for:** people with existing CVD (previous MI, angina, stroke, or TIA),
  people with familial hypercholesterolaemia (FH — assess separately), patients
  outside the 25–84 age range, or use as a substitute for clinical judgement.
  QRISK3 estimates risk; it does not prescribe.

## Scoring system

**Primary instrument:** QRISK3, a sex-specific survival model published by
Hippisley-Cox *et al.* and distributed by ClinRisk Ltd as licensed software. The
form holds no QRISK3 coefficients and no substitute for them: a formula of our own
would give a number that is not a QRISK3 risk.

The report gives, in place of a result:

- **Input status** — inputs complete, incomplete, or QRISK3 not valid.
- **Next step** — what is still needed, or the link to the QRISK3 calculator.
- **Recorded inputs** — every QRISK3 input in words, ready to enter there.
- **Flagged issues** — see [`spec/index.md`](spec/index.md) §5.

**Inputs.**

| Group | Inputs |
| --- | --- |
| Demographics | age (25–84), sex, ethnicity (nine-category), Townsend deprivation score (derived from postcode; optional) |
| Lifestyle | smoking status (non / ex / light / moderate / heavy), body-mass index (BMI) |
| Cardiometabolic | diabetes status (none / type 1 / type 2), total-cholesterol : HDL ratio, systolic blood pressure, systolic blood-pressure standard deviation (SBP SD, its visit-to-visit variability), on blood-pressure treatment |
| History | family history of coronary heart disease in a first-degree relative under 60, atrial fibrillation, chronic kidney disease (stage 3, 4, or 5), migraine, rheumatoid arthritis, systemic lupus erythematosus (SLE), severe mental illness, erectile dysfunction (men) |
| Medication | on atypical antipsychotics, on regular corticosteroids |

**Use of the result.** NICE NG238 sets out what to do with a QRISK3 result. This
form does not interpret one, because it does not calculate one.

## Assessment steps

Completed in order on a single continuous single-page wizard. Each step records
routinely collected primary-care data.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | assessing clinician name and role, date and time of assessment, care setting |
| 2 | Patient identification | patient identifier, age, sex, ethnicity, postcode / Townsend deprivation score (optional) |
| 3 | Eligibility | confirm no established CVD, no familial hypercholesterolaemia, age within 25–84 |
| 4 | Lifestyle | smoking status, body-mass index (or height and weight) |
| 5 | Cardiometabolic measurements | total-cholesterol : HDL ratio, systolic blood pressure, systolic BP standard deviation, on blood-pressure treatment |
| 6 | Comorbidities | diabetes status, family history of CHD, atrial fibrillation, chronic kidney disease stage, migraine, rheumatoid arthritis, SLE, severe mental illness, erectile dysfunction |
| 7 | Medication | atypical antipsychotics, regular corticosteroids |
| 8 | Summary and result | input status, next step, recorded inputs, flagged issues, free-text clinical note |

## Conventions

- Empty string `''` for unanswered text and enum fields; `null` for unanswered
  numeric, date, and time fields.
- camelCase property names in TypeScript and front-end Rust serde; snake_case in
  SQL and Rust internals.
- UUIDv4 primary keys via `gen_random_uuid()`.
- Timestamps on every table: `created_at`, `updated_at`, `deleted_at`.
- Import and export via JSON, XML, CSV, and TSV.
- The scoring engine is pure (no side effects, no I/O) and unit-tested.

## Compliance

- **MDCG 2019-11 Rev.1** (EU MDR/IVDR software classification) — the form records
  inputs and checks eligibility; it gives no risk result.
- **UK Medical Devices Regulations 2002.**
- **ISO/IEC/IEEE 26514:2022** — design and development of information for users.
- **UK MHRA** *Software and AI as a Medical Device.*

## Clinical references

- Hippisley-Cox J., Coupland C., Brindle P. Development and validation of QRISK3
  risk prediction algorithms to estimate future risk of cardiovascular disease.
  *BMJ* 2017; 357:j2099.
- NICE NG238. *Cardiovascular disease: risk assessment and reduction, including
  lipid modification* (2023, updating CG181).
- NICE CG181. *Cardiovascular disease: risk assessment and reduction* (2014,
  updated 2016).
- ClinRisk Ltd. QRISK3 calculator. <https://qrisk.org>

## Verify

```sh
bin/test-form qrisk3-cardiovascular-disease-risk-score
```
