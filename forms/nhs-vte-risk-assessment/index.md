# NHS National VTE Risk Assessment (NICE NG89)

Open-government NHS England / NICE NG89 National VTE Risk Assessment implementation — distinct from Caprini and Padua by explicitly balancing thrombosis predictors against bleeding contraindications.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `nhs-vte-risk-assessment`
- **Summary:** Mandatory hospital admission venous thromboembolism versus bleeding-risk balance tool guiding pharmacological (LMWH) vs mechanical prophylaxis.
- **PostgreSQL schema:** `nhs_vte_risk_assessment`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Balances mobility/surgical/patient VTE risk factors against active/procedural bleeding risks: **Low VTE risk** (early mobilization), **Pharmacological prophylaxis indicated** (VTE risk + no bleeding risk), **Mechanical prophylaxis only** (VTE risk + bleeding contraindication).

As in the Department of Health VTE risk assessment tool, a medical patient not expected to have significantly reduced mobility needs no further assessment: with no significantly reduced mobility and no qualifying surgery or trauma, in the `acute-admission` care setting (or none recorded), the result is **Low VTE risk** even if patient-related factors are present (flagged medium, because a surgical patient must still be assessed). This does not apply in the `orthopaedics` or `maternity` care settings.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Thrombosis vs bleeding risk balance | Significantly reduced mobility relative to normal state (expected >= 3 days)?, Surgery (> 90 min, or > 60 min pelvic/lower limb) or acute trauma?, Patient-related VTE risk (active cancer, age >60, ICU, dehydration, BMI >30, prior VTE, thrombophilia)?, Active bleeding, acquired bleeding disorder, platelets < 75, or already on full anticoagulation?, Acute stroke, lumbar puncture/epidural within 12h, uncontrolled BP >= 230/120, or neuro/eye surgery? |
| 4 | Clinical notes | Clinical notes |

## References

- NICE Guideline NG89: Venous thromboembolism in over 16s: reducing the risk of hospital-acquired deep vein thrombosis or pulmonary embolism (2018 / updated 2019).
- NHS England National VTE Risk Assessment Tool (Department of Health & Social Care).
