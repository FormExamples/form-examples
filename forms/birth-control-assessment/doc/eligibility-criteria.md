# UK MEC Eligibility Criteria

The UK Medical Eligibility Criteria for Contraceptive Use (UK MEC) is the
domestic adaptation of the WHO Medical Eligibility Criteria, published and
maintained by the Faculty of Sexual & Reproductive Healthcare (FSRH) of the
Royal College of Obstetricians and Gynaecologists.

## Four-category framework

UK MEC classifies each combination of method and medical condition into one of
four categories:

| Category | Definition (UK MEC 2016, amended 2019) |
| -------- | -------------------------------------- |
| UKMEC 1  | A condition for which there is no restriction for the use of the method. |
| UKMEC 2  | A condition where the advantages of using the method generally outweigh the theoretical or proven risks. |
| UKMEC 3  | A condition where the theoretical or proven risks usually outweigh the advantages of using the method. The provision of the method requires expert clinical judgement and/or referral to a specialist contraceptive provider. |
| UKMEC 4  | A condition which represents an unacceptable health risk if the method is used. |

Source: FSRH Clinical Effectiveness Unit. *UK Medical Eligibility Criteria
for Contraceptive Use (UKMEC 2016) — Amended September 2019.*
<https://www.fsrh.org/standards-and-guidance/uk-medical-eligibility-criteria/>

## Methods covered

The form gives a category to the six UK MEC method columns:

- Combined hormonal contraception (CHC): pill, patch, ring (one column for all three)
- Progestogen-only pill (POP)
- Progestogen-only injectable (DMPA)
- Progestogen-only implant (IMP)
- Levonorgestrel-releasing intrauterine system (LNG-IUS)
- Copper intrauterine device (Cu-IUD)

Barrier and natural methods can be chosen as a preference but have no category.

UKMEC 2025 has replaced UKMEC 2016. This form still uses the 2016 tables (amended
September 2019). The 2025 edition raises several categories, for example the
injection after venous thromboembolism (2 to 3).

## Categories used

`mec-rules` holds these rows, taken from the UKMEC 2016 (amended 2019) summary table:
<https://www.cosrh.org/Common/Uploaded%20files/documents/fsrh-ukmec-summary-september-2019.pdf>.
Where a question covers several UK MEC rows, the most restrictive is used and the
text gives the lower category.

| Answer | Cu-IUD | LNG-IUS | IMP | DMPA | POP | CHC |
| ------ | ------ | ------- | --- | ---- | --- | --- |
| Aged under 18 | 2 | 2 | 1 | 2 | 1 | 1 |
| Aged 18 or 19 | 2 | 2 | 1 | 1 | 1 | 1 |
| Aged 40 to 45 | 1 | 1 | 1 | 1 | 1 | 2 |
| Aged over 45 | 1 | 1 | 1 | 2 | 1 | 2 |
| Breastfeeding, less than 6 weeks after delivery | 1 | 1 | 1 | 2 | 1 | 4 |
| Breastfeeding, 6 weeks to 6 months after delivery | 1 | 1 | 1 | 1 | 1 | 2 |
| Not breastfeeding, less than 3 weeks after delivery (CHC is UK MEC 3 if there is no other risk factor for venous thromboembolism) | 1 | 1 | 1 | 2 | 1 | 4 |
| Not breastfeeding, 3 to 6 weeks after delivery (CHC is UK MEC 2 and the injection UK MEC 1 if there is no other risk factor for venous thromboembolism) | 1 | 1 | 1 | 2 | 1 | 3 |
| Less than 4 weeks after delivery: intrauterine insertion (UK MEC 1 within 48 hours) | 3 | 3 | 1 | 1 | 1 | 1 |
| Current smoker, aged under 35 | 1 | 1 | 1 | 1 | 1 | 2 |
| Aged 35 or over, smoking fewer than 15 cigarettes a day | 1 | 1 | 1 | 1 | 1 | 3 |
| Aged 35 or over, smoking 15 or more cigarettes a day | 1 | 1 | 1 | 1 | 1 | 4 |
| Aged 35 or over, stopped smoking (UK MEC 2 if a year or more ago) | 1 | 1 | 1 | 1 | 1 | 3 |
| BMI 30 to 34.9 | 1 | 1 | 1 | 1 | 1 | 2 |
| BMI 35 or over | 1 | 1 | 1 | 1 | 1 | 3 |
| More than one risk factor for cardiovascular disease (smoking, diabetes, hypertension, obesity, high cholesterol) | 1 | 2 | 2 | 3 | 2 | 3 |
| Hypertension, blood pressure below 140/90 or not recorded | 1 | 1 | 1 | 2 | 1 | 3 |
| Blood pressure 140 to 159 systolic, or 90 to 99 diastolic | 1 | 1 | 1 | 1 | 1 | 3 |
| Blood pressure 160 or over systolic, or 100 or over diastolic | 1 | 1 | 1 | 2 | 1 | 4 |
| Ischaemic heart disease (the hormonal IUS, implant and progestogen-only pill are UK MEC 3 if it began during use) | 1 | 2 | 2 | 3 | 2 | 4 |
| Stroke or transient ischaemic attack (the hormonal IUS, implant and progestogen-only pill are UK MEC 3 if it began during use) | 1 | 2 | 2 | 3 | 2 | 4 |
| Valvular heart disease, uncomplicated | 1 | 1 | 1 | 1 | 1 | 2 |
| Valvular heart disease with complications | 2 | 2 | 1 | 1 | 1 | 4 |
| High cholesterol | 1 | 2 | 2 | 2 | 2 | 2 |
| Previous deep vein thrombosis or pulmonary embolism | 1 | 2 | 2 | 2 | 2 | 4 |
| Known thrombophilia | 1 | 2 | 2 | 2 | 2 | 4 |
| Venous thromboembolism in a first-degree relative (UK MEC 2 if the relative was aged 45 or over) | 1 | 1 | 1 | 1 | 1 | 3 |
| Prolonged immobility, not due to surgery | 1 | 1 | 1 | 1 | 1 | 3 |
| Major surgery without prolonged immobilisation | 1 | 1 | 1 | 1 | 1 | 2 |
| Major surgery with prolonged immobilisation | 1 | 2 | 2 | 2 | 2 | 4 |
| Migraine without aura (CHC is UK MEC 3 and the progestogen-only pill UK MEC 2 if it began during use) | 1 | 2 | 2 | 2 | 1 | 2 |
| Migraine with aura, at any age | 1 | 2 | 2 | 2 | 2 | 4 |
| Current breast cancer | 1 | 4 | 4 | 4 | 4 | 4 |
| Past breast cancer, however long ago | 1 | 3 | 3 | 3 | 3 | 3 |
| Cervical cancer, taken as awaiting treatment (intrauterine methods are UK MEC 3 after radical trachelectomy) | 4 | 4 | 2 | 2 | 1 | 2 |
| Active viral hepatitis (CHC is UK MEC 2 to continue) | 1 | 1 | 1 | 1 | 1 | 3 |
| Cirrhosis, taken as severe (every method is UK MEC 1 if mild and compensated) | 1 | 3 | 3 | 3 | 3 | 4 |
| Liver tumour, taken as adenoma or carcinoma (hormonal methods are UK MEC 2 for focal nodular hyperplasia) | 1 | 3 | 3 | 3 | 3 | 4 |
| Gallbladder disease (CHC is UK MEC 2 if it causes no symptoms or was treated by cholecystectomy) | 1 | 2 | 2 | 2 | 2 | 3 |
| Inflammatory bowel disease | 1 | 1 | 1 | 1 | 2 | 2 |
| Systemic lupus erythematosus | 1 | 2 | 2 | 2 | 2 | 2 |
| Systemic lupus erythematosus with antiphospholipid antibodies | 1 | 2 | 2 | 2 | 2 | 4 |
| Diabetes without vascular complications | 1 | 2 | 2 | 2 | 2 | 2 |
| Diabetes with vascular complications | 1 | 2 | 2 | 2 | 2 | 3 |
| Sexually transmitted infection, taken as gonorrhoea or symptomatic chlamydia (lower for other infections) | 4 | 4 | 1 | 1 | 1 | 1 |
| Irregular cycle | 1 | 1 | 2 | 2 | 2 | 1 |
| Heavy menstrual bleeding (the hormonal IUS is UK MEC 2 to continue) | 2 | 1 | 2 | 2 | 2 | 1 |
| Bleeding between periods or after intercourse, taken as unexplained until it is investigated | 4 | 4 | 3 | 3 | 2 | 2 |
| Severe dysmenorrhoea | 2 | 1 | 1 | 1 | 1 | 1 |

Epilepsy, past gestational diabetes, a family history of cardiovascular disease
and resolved pelvic inflammatory disease are UK MEC 1 for every method or have no
row. Interacting drugs have no category in UKMEC 2016 and raise a flag.

## Quick Reference Guide

The FSRH publishes a printable quick reference table summarizing every
condition-method category. The form's `mec-grader.ts` engine mirrors the
structure of that table.

Quick Reference: <https://www.fsrh.org/standards-and-guidance/documents/ukmec-2016/>

## Out of scope

The form does not implement WHO MEC categories for methods not licensed in
the UK (for example, monthly combined injectable contraceptives), and does
not advise on emergency contraception dosing — see FSRH's separate
*Emergency Contraception* CEU guideline for that pathway.
