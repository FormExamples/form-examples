# AHA PREVENT equations

The American Heart Association *PREVENT* (Predicting Risk of CVD EVENTs)
equations were released in 2023 to replace the 2013 Pooled Cohort
Equations (PCE) for primary CVD prevention. PREVENT predicts 10- and
30-year risk of total CVD (ASCVD + heart failure), with sub-models for
ASCVD-only and heart-failure-only outcomes.

## Primary source

- Khan SS, Matsushita K, Sang Y, et al. *Development and validation of the
  American Heart Association's PREVENT equations.* Circulation
  2024;149(6):430-449. DOI: 10.1161/CIRCULATIONAHA.123.067626.
  PMID: 37947085.

Companion AHA scientific statement:

- Khan SS, Coresh J, Pencina MJ, et al. *Novel Prediction Equations for
  Absolute Risk Assessment of Total Cardiovascular Disease Incorporating
  Cardiovascular-Kidney-Metabolic Health: A Scientific Statement From the
  American Heart Association.* Circulation 2023;148(24):1982-2004.
  DOI: 10.1161/CIR.0000000000001191. PMID: 37947085.

## Cohort

PREVENT was developed using individual-level data from 25 cohorts including
3,281,919 person-time observations from 6,612,004 unique individuals aged
30–79 years without prior CVD, drawn from electronic health records and
research cohorts in the United States.

Outcomes were ascertained using validated EHR algorithms and adjudicated
events. The cohort by design includes adults from all major US ethnic
groups but the equations are not race-stratified — unlike the 2013 PCE,
PREVENT does not include race as a predictor (Khan 2024 §Methods).

## Predictor set

Base model:

- Age (30–79 y).
- Sex.
- Total cholesterol (mg/dL or mmol/L).
- HDL cholesterol.
- Systolic blood pressure.
- Antihypertensive use.
- Diabetes (yes/no).
- Current smoking (yes/no).
- eGFR (CKD-EPI 2021 equation, mL/min/1.73 m²).
- BMI (kg/m²).

Optional add-ons for total CVD risk (Khan 2024 Table 4):

- HbA1c.
- Urine albumin-to-creatinine ratio (UACR).
- Social deprivation index (zip-code derived).

## Outputs

- 10-year risk of total CVD.
- 30-year risk of total CVD.
- 10-year risk of ASCVD (subset).
- 10-year risk of heart failure (subset).
- 30-year analogues of all three.

## Risk bands

PREVENT does not define risk bands. This form keeps the four bands of the 2019
ACC/AHA primary prevention guideline (Arnett 2019) and applies them to 10-year
total CVD risk:

- Low: < 5 %
- Borderline: 5 – < 7.5 %
- Intermediate: 7.5 – < 20 %
- High: ≥ 20 %

The guideline set these for 10-year **ASCVD** risk from the Pooled Cohort
Equations, not for total CVD risk from PREVENT. Newer guidance built on PREVENT
uses other cut-points, on PREVENT ASCVD risk. The report says so beside the band.

## Calculator

- AHA PREVENT online calculator:
  <https://professional.heart.org/en/guidelines-and-statements/prevent-calculator>
- MDCalc PREVENT calculator:
  <https://www.mdcalc.com/calc/10491/predicting-risk-cardiovascular-disease-events-prevent>

## Equations used in this form

The form calculates the **base** model for total CVD, ASCVD and heart failure at 10
and 30 years. It does not calculate the models that add HbA1c, UACR or the social
deprivation index: selecting the full model raises `FLAG-MODEL-001`.

Risk is logistic: `risk = 1 / (1 + exp(-L))`, where L is the constant plus the sum of
each coefficient times its term.

| Term | Value |
| --- | --- |
| Age | (age − 55) / 10 |
| Age squared | the age term squared, 30-year models only |
| Non-HDL cholesterol | (total − HDL) in mmol/L − 3.5 |
| HDL cholesterol | (HDL in mmol/L − 1.3) / 0.3 |
| Systolic below 110 | (min(SBP, 110) − 110) / 20 |
| Systolic 110 and above | (max(SBP, 110) − 130) / 20 |
| BMI below 30 | (min(BMI, 30) − 25) / 5, heart failure only |
| BMI 30 and above | (max(BMI, 30) − 30) / 5, heart failure only |
| eGFR below 60 | (min(eGFR, 60) − 60) / −15 |
| eGFR 60 and above | (max(eGFR, 60) − 90) / −15 |
| Diabetes, current smoker, blood pressure treatment, statin | 1 for yes, 0 for no |
| Interactions | treatment × systolic 110 and above; statin × non-HDL; age × each of non-HDL, HDL, systolic 110 and above, diabetes, smoker, BMI 30 and above, eGFR below 60 |

mg/dL × 0.02586 = mmol/L.

The coefficients are in `front-end-with-html/js/prevent-equations.js` and
`front-end-with-svelte/src/lib/engine/prevent-equations.ts`. They are those of the
supplement to Khan 2024, checked against the transcription in the PooledCohort R
package (<https://github.com/bcjaeger/PooledCohort>, `data-raw/coefs_prevent.xlsx`).

### Reference case

From the preventr R package (Mayer M, <https://martingmayer.com/preventr/>): woman, 50,
SBP 160 on treatment, total cholesterol 200 mg/dL, HDL 45 mg/dL, no statin, diabetes,
non-smoker, eGFR 90, BMI 35.

| Outcome | 10 years | 30 years |
| --- | --- | --- |
| Total CVD | 14.7 % | 53.0 % |
| ASCVD | 9.2 % | 35.4 % |
| Heart failure | 8.1 % | 39.0 % |

### Limits

There is no result outside these limits, or with known CVD: age 30–79, total
cholesterol 130–320 mg/dL, HDL 20–100 mg/dL, SBP 90–200 mmHg, eGFR 15–140. Heart
failure also needs a BMI from 18.5 to below 40. 30-year risk is given for ages 30–59.

## Differences from PCE 2013

- Race-free (PCE used black/non-black categorization).
- Adds eGFR and BMI as predictors (PCE had neither).
- Adds 30-year horizon (PCE was 10-year only).
- Adds heart failure outcome (PCE was ASCVD only).
- Re-calibrated to recent US cohorts (PCE used cohorts from 1948–1990s and
  was shown to overestimate risk in contemporary US adults).

## References

- Arnett DK et al. *2019 ACC/AHA Guideline on the Primary Prevention of
  Cardiovascular Disease.* Circulation 2019;140(11):e596-e646.
  DOI: 10.1161/CIR.0000000000000678.
- Khan SS et al. *Development and validation of the American Heart
  Association's PREVENT equations.* Circulation 2024;149(6):430-449.
  DOI: 10.1161/CIRCULATIONAHA.123.067626.
- Khan SS et al. *Novel Prediction Equations… Scientific Statement.*
  Circulation 2023;148(24):1982-2004.
  DOI: 10.1161/CIR.0000000000001191.
- AHA PREVENT calculator.
  <https://professional.heart.org/en/guidelines-and-statements/prevent-calculator>
