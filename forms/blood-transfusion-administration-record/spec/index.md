# Blood Transfusion Administration Record — Living Domain Specification

## 1. Purpose

Bedside haemovigilance and blood component administration checklist aligned with British Society for Haematology (BSH) and Serious Hazards of Transfusion (SHOT) guidelines — the clinical administration partner to Blood Cross-Match Test Request and Result.

## 2. Data Model

Stored in PostgreSQL schema `blood_transfusion_administration_record` with relational tables `patient`, `clinician`, `blood_transfusion_record`, `blood_transfusion_record_grade`, `blood_transfusion_record_grade_rule`, and `blood_transfusion_record_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Enforces zero-tolerance bedside identity, ABO/RhD compatibility, expiry/visual integrity, special requirements, consent, and baseline observation gates. Classifies into `safe-completed` (complete checks + no reaction), `pause-clinical-review` (mild febrile/allergic reaction), `do-not-transfuse` (any failed safety check), or `stop-emergency-reaction` (suspected severe reaction).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

### Monitoring gaps and traceability

- The blood component type and the unit donation number are required. Without
  them the unit cannot be traced, so the record is incomplete and is never
  `safe-completed`.
- The 4-hour window answer is required (BSH: complete the transfusion within 4
  hours of removal from temperature-controlled storage).
- `fifteenMinObsRecorded: no` (flag `F-BT-OBS15-001`, medium) and
  `withinFourHourWindow: no` (flag `F-BT-4HR-001`, medium) place the record in
  `pause-clinical-review`, unless a failed bedside check or severe reaction
  places it higher. Neither is ever `safe-completed`.

## 4. Safety Flags

Allowed flag categories: `acute-transfusion-reaction`, `bedside-check-failure`, `four-hour-breach`, `incomplete-assessment`, `other`.

## 5. References

- British Society for Haematology (BSH): Guideline on the Administration of Blood Components (2017; updated 2023).
- Serious Hazards of Transfusion (SHOT) UK Annual Haemovigilance Reports.
- NICE Guideline NG24: Blood transfusion.
