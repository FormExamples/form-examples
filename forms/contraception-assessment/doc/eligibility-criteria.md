# UKMEC eligibility criteria

The contraception-assessment form mirrors UKMEC 2016 (amended September 2019)
for the methods that the FSRH publication classifies. UKMEC is
maintained by the Faculty of Sexual & Reproductive Healthcare (FSRH) of the
Royal College of Obstetricians and Gynaecologists.

Landing page:
<https://www.fsrh.org/standards-and-guidance/uk-medical-eligibility-criteria/>

## Category framework

| Category | Definition |
| -------- | ---------- |
| UKMEC 1  | No restriction on use. |
| UKMEC 2  | Advantages of use generally outweigh theoretical or proven risks. |
| UKMEC 3  | Theoretical or proven risks usually outweigh advantages; requires expert clinical judgement or specialist referral. |
| UKMEC 4  | Unacceptable health risk if method is used. |

Categories may be split into "initiation" (I) and "continuation" (C) where
the same condition has different implications at the two points (for example
heavy menstrual bleeding and the LNG-IUS: 1 to start, 2 to continue).

Edition: UKMEC 2025 has replaced UKMEC 2016. This form still uses the 2016 tables
(amended September 2019). The 2025 edition raises several categories, for
example the injection after venous thromboembolism (2 to 3).

Source: FSRH, *UKMEC 2016 (amended September 2019)*, summary table:
<https://www.cosrh.org/Common/Uploaded%20files/documents/fsrh-ukmec-summary-september-2019.pdf>

## Methods scored

| Method on the form | UKMEC column |
| ------------------ | ------------ |
| Combined oral contraceptive, patch, vaginal ring | CHC (one column for all three) |
| Progestogen-only pill | POP |
| Injectable | DMPA |
| Subdermal implant | IMP |
| LNG-IUS | LNG-IUS |
| Copper IUD | Cu-IUD |
| Barrier methods, natural family planning, sterilisation | None: "Not covered by UKMEC" |

## Categories used

`ukmec-rules` holds these rows. "Broad" marks a question that covers several
UKMEC rows; the most restrictive one is used, and the lower one is given in the
last column.

| Answer | Cu-IUD | LNG-IUS | IMP | DMPA | POP | CHC | Note |
| ------ | ------ | ------- | --- | ---- | --- | --- | ---- |
| Aged under 18 | 2 | 2 | 1 | 2 | 1 | 1 | |
| Aged 18 or 19 | 2 | 2 | 1 | 1 | 1 | 1 | |
| Aged 40 to 45 | 1 | 1 | 1 | 1 | 1 | 2 | |
| Aged over 45 | 1 | 1 | 1 | 2 | 1 | 2 | |
| Breastfeeding, under 6 weeks | 1 | 1 | 1 | 2 | 1 | 4 | |
| Breastfeeding, 6 weeks to 6 months | 1 | 1 | 1 | 1 | 1 | 2 | |
| Not breastfeeding, under 3 weeks | 1 | 1 | 1 | 2 | 1 | 4 | Broad: CHC 3 without other VTE risk factors |
| Not breastfeeding, 3 to 6 weeks | 1 | 1 | 1 | 2 | 1 | 3 | Broad: CHC 2, DMPA 1 without other VTE risk factors |
| 48 hours to 4 weeks after delivery | 3 | 3 | 1 | 1 | 1 | 1 | Intrauterine insertion |
| Smoker under 35 | 1 | 1 | 1 | 1 | 1 | 2 | |
| Aged 35 or over, under 15 a day | 1 | 1 | 1 | 1 | 1 | 3 | |
| Aged 35 or over, 15 or more a day | 1 | 1 | 1 | 1 | 1 | 4 | |
| Aged 35 or over, stopped | 1 | 1 | 1 | 1 | 1 | 3 | Broad: CHC 2 if a year or more ago |
| BMI 30 to 34.9 | 1 | 1 | 1 | 1 | 1 | 2 | |
| BMI 35 or over | 1 | 1 | 1 | 1 | 1 | 3 | |
| Several cardiovascular risk factors | 1 | 2 | 2 | 3 | 2 | 3 | Two or more of smoking, diabetes, hypertension, BMI 30 or over, dyslipidaemia |
| Hypertension, controlled | 1 | 1 | 1 | 2 | 1 | 3 | |
| 140 to 159 systolic, or 90 to 99 diastolic | 1 | 1 | 1 | 1 | 1 | 3 | |
| 160 or over systolic, or 100 or over diastolic | 1 | 1 | 1 | 2 | 1 | 4 | |
| Dyslipidaemia | 1 | 2 | 2 | 2 | 2 | 2 | |
| Venous thromboembolism | 1 | 2 | 2 | 2 | 2 | 4 | |
| Migraine with aura, any age | 1 | 2 | 2 | 2 | 2 | 4 | |
| Breast cancer | 1 | 4 | 4 | 4 | 4 | 4 | Broad: 3 if in the past |
| Liver disease | 1 | 3 | 3 | 3 | 3 | 4 | Broad: severe cirrhosis or a tumour |
| Diabetes | 1 | 2 | 2 | 2 | 2 | 3 | Broad: CHC 2 without vascular disease |
| HIV | 3 | 3 | 1 | 1 | 1 | 1 | Broad: 2 if CD4 is 200 or over |
| Heavy menstrual bleeding | 2 | 1 | 2 | 2 | 2 | 1 | LNG-IUS 2 to continue |
| Severe dysmenorrhoea | 2 | 1 | 1 | 1 | 1 | 1 | |

The form does not ask about stroke, ischaemic heart disease, thrombogenic
mutations, lupus or recent surgery, all of which have UKMEC categories. Ask
about them before choosing a method.

## Quick reference

The FSRH Quick Reference Guide is the canonical condensed lookup table
referenced by the engine. It is linked under "Category framework" above.

## Out-of-scope clinical decisions

The form does not advise on:

- Bridging contraception during surgical procedures
- Emergency contraception choice or dosing (UPA vs LNG vs Cu-IUD)
- Termination of pregnancy pathways
- Sterilization counselling
- Contraception in patients aged < 16 (separate Fraser-competence assessment
  required)
