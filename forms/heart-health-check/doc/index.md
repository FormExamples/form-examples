# Heart Health Check: Documentation

## Overview

The NHS Heart Health Check is a cardiovascular risk assessment programme for adults aged 40–74 in England. This form records the risk factors and the QRISK3 inputs. It does not calculate a 10-year cardiovascular disease (CVD) risk or a heart age.

## Risk assessment methodology

The NHS Health Check uses QRISK3. QRISK3 is licensed software, so this form holds no coefficients and no substitute formula. It names the inputs still needed, lists findings and safety flags, and points to the QRISK3 calculator at <https://qrisk.org>.

## Data model

The assessment data is structured into 10 sections matching the 10-step wizard:

1. **Patient Information** - name, DOB, NHS number, contact, GP details
2. **Demographics & Ethnicity** - age, sex, ethnicity, Townsend deprivation score
3. **Blood Pressure** - systolic, diastolic, SD, treatment status
4. **Cholesterol** - total cholesterol, HDL, TC/HDL ratio, statin status
5. **Medical Conditions** - diabetes, AF, RA, CKD, migraine, SMI, ED, medications
6. **Family History** - CVD under 60, relationship, diabetes history
7. **Smoking & Alcohol** - smoking status, quantity, alcohol use, AUDIT
8. **Physical Activity & Diet** - activity minutes, intensity, diet quality
9. **Body Measurements** - height, weight, BMI, waist circumference
10. **Review & Calculate** - clinician name, date, notes, AUDIT score

## References

- [NHS Health Check programme](https://www.nhs.uk/conditions/nhs-health-check/)
- [QRISK3 algorithm](https://qrisk.org/three/)
- [NICE CG181: Cardiovascular disease risk assessment](https://www.nice.org.uk/guidance/cg181)
