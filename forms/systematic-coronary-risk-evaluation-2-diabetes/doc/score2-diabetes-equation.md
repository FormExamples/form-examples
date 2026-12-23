# SCORE2-Diabetes equation

SCORE2-Diabetes extends the European Society of Cardiology's SCORE2 risk
algorithm with diabetes-specific predictors. It estimates 10-year risk of
fatal and non-fatal CVD in adults aged 40–79 with type 2 diabetes and
without prior CVD.

## Primary sources

- SCORE2-Diabetes Working Group and ESC Cardiovascular Risk
  Collaboration. *SCORE2-Diabetes: 10-year cardiovascular risk estimation
  in type 2 diabetes in Europe.* Eur Heart J 2023;44(28):2544-2556.
  DOI: 10.1093/eurheartj/ehad260. PMID: 37247330.
- SCORE2 working group and ESC Cardiovascular Risk Collaboration. *SCORE2
  risk prediction algorithms: new models to estimate 10-year risk of
  cardiovascular disease in Europe.* Eur Heart J 2021;42(25):2439-2454.
  DOI: 10.1093/eurheartj/ehab309.

## Derivation and validation

- Derivation cohorts: SCORE2-Diabetes pooled 229,460 individuals with type
  2 diabetes from four cohorts (UK Biobank, Scottish Care Information –
  Diabetes Collaboration, Clinical Practice Research Datalink, and the
  Emerging Risk Factors Collaboration), with 43,706 incident CVD events.
- External validation: 217,036 participants from eight cohorts.
- Outcome: composite of cardiovascular death, non-fatal myocardial
  infarction, and non-fatal stroke.

## Predictor set

In addition to the SCORE2 baseline predictors:

- Age.
- Sex.
- Current smoking (yes/no).
- Systolic blood pressure.
- Total cholesterol and HDL cholesterol (mmol/L).

SCORE2-Diabetes adds:

- Age at diagnosis of diabetes (years).
- HbA1c (mmol/mol).
- eGFR (mL/min/1.73 m²).

## Recalibration to risk regions

SCORE2 and SCORE2-Diabetes are recalibrated to four European CVD-mortality
risk regions (Low, Moderate, High, Very High) defined by WHO age-
standardized CVD mortality. The recalibration tables are in the 2021 and
2023 ESC publications and in the 2021 ESC Prevention Guidelines.

- Low-risk countries include Belgium, Denmark, France, Germany, Israel,
  Luxembourg, Norway, Spain, Switzerland, the Netherlands, the United
  Kingdom (Hageman 2021 Table 2; 2021 ESC Prevention Guidelines §3.5).
- Moderate-risk countries include Austria, Cyprus, Finland, Iceland,
  Ireland, Italy, Malta, Portugal, San Marino, Slovenia, Sweden.
- High-risk countries include Albania, Bosnia and Herzegovina, Croatia,
  Czech Republic, Estonia, Hungary, Kazakhstan, Poland, Slovakia, Türkiye.
- Very-high-risk countries include Algeria, Armenia, Azerbaijan, Belarus,
  Bulgaria, Egypt, Georgia, Kyrgyzstan, Latvia, Lebanon, Libya, Lithuania,
  Montenegro, Morocco, Republic of Moldova, Romania, Russian Federation,
  Serbia, Syrian Arab Republic, North Macedonia, Tunisia, Ukraine,
  Uzbekistan.

## Risk categories (ESC 2023)

The 2023 ESC guideline on cardiovascular disease in patients with diabetes uses
one set of categories for every age:

- Low: 10-year risk below 5 %.
- Moderate: 5 % to below 10 %.
- High: 10 % to below 20 %.
- Very high: 20 % or more, or established atherosclerotic cardiovascular disease, or
  severe target-organ damage. These last two need no score.

Severe target-organ damage is any of: eGFR below 45 mL/min/1.73 m²; eGFR 45–59 with
microalbuminuria (ACR 30–300 mg/g, about 3–30 mg/mmol); proteinuria (ACR above
300 mg/g, about 30 mg/mmol); or microvascular disease at three or more sites, for
example microalbuminuria with retinopathy and neuropathy.

The age-modified cut-points of the 2021 ESC prevention guideline (7.5 % and 10 %)
belong to SCORE2 in people without diabetes. They are not used here.

This form also counts heart failure and TIA as established cardiovascular disease.

## Equation

The published coefficients (Supplementary Methods Table 1 of the paper) use:

- age = (age − 60) / 5
- smoker = 1 for a current smoker, otherwise 0
- sbp = (systolic mmHg − 120) / 20
- tchol = total cholesterol mmol/L − 6
- hdl = (HDL mmol/L − 1.3) / 0.5
- agedx = (age at diagnosis − 50) / 5
- hba1c = (HbA1c mmol/mol − 31) / 9.34
- egfr = (ln(eGFR) − 4.5) / 0.15

| Term | Men | Women |
| --- | --- | --- |
| age | 0.5368 | 0.6624 |
| smoker | 0.4774 | 0.6139 |
| sbp | 0.1322 | 0.1421 |
| diabetes (always 1) | 0.6457 | 0.8096 |
| tchol | 0.1102 | 0.1127 |
| hdl | -0.1087 | -0.1568 |
| age × smoker | -0.0672 | -0.1122 |
| age × sbp | -0.0268 | -0.0167 |
| age × diabetes | -0.0983 | -0.1272 |
| age × tchol | -0.0181 | -0.02 |
| age × hdl | 0.0095 | 0.0186 |
| agedx | -0.0998 | -0.118 |
| hba1c | 0.0955 | 0.1173 |
| egfr | -0.0591 | -0.064 |
| egfr² | 0.0058 | 0.0062 |
| age × hba1c | -0.0134 | -0.0196 |
| age × egfr | 0.0115 | 0.0169 |
| 10-year baseline survival | 0.9605 | 0.9776 |

Uncalibrated risk = 1 − S^exp(sum of coefficient × term).

Calibrated risk = 1 − exp(−exp(scale 1 + scale 2 × ln(−ln(1 − uncalibrated risk)))).

| Region | Men: scale 1, scale 2 | Women: scale 1, scale 2 |
| --- | --- | --- |
| Low | −0.5699, 0.7476 | −0.7380, 0.7019 |
| Moderate | −0.1565, 0.8009 | −0.3143, 0.7701 |
| High | 0.3207, 0.9360 | 0.5710, 0.9369 |
| Very high | 0.5836, 0.8294 | 0.9412, 0.8329 |

## Published examples

From the paper's structured graphical abstract: age 60, non-smoker, systolic
140 mmHg, total cholesterol 5.5 mmol/L, HDL 1.3 mmol/L.

| Diabetes values | Sex | Low | Moderate | High | Very high |
| --- | --- | --- | --- | --- | --- |
| Diagnosed at 60, HbA1c 50, eGFR 90 | Man | 8.4 % | 11.0 % | 12.5 % | 20.3 % |
| | Woman | 6.1 % | 7.6 % | 11.1 % | 20.6 % |
| Diagnosed at 50, HbA1c 70, eGFR 60 | Man | 12.9 % | 17.2 % | 21.0 % | 31.2 % |
| | Woman | 9.8 % | 12.7 % | 20.4 % | 34.0 % |

The Svelte engine's tests check all sixteen. (The paper's text gives 7.9 % for the
first woman in the moderate region; its figure, and the coefficients, give 7.6 %.)

## References

- Hageman SHJ, McKay AJ, Ueda P, et al. *SCORE2-Diabetes.* Eur Heart J
  2023;44(28):2544-2556. DOI: 10.1093/eurheartj/ehad260.
- SCORE2 Working Group. Eur Heart J 2021;42(25):2439-2454.
  DOI: 10.1093/eurheartj/ehab309.
- Marx N, Federici M, Schütt K, et al. *2023 ESC Guidelines for the management of
  cardiovascular disease in patients with diabetes.* Eur Heart J
  2023;44(39):4043-4140. DOI: 10.1093/eurheartj/ehad192.
- Visseren FLJ et al. *2021 ESC Prevention Guidelines.* Eur Heart J
  2021;42(34):3227-3337. DOI: 10.1093/eurheartj/ehab484.
- ESC SCORE2-Diabetes calculator.
  <https://www.escardio.org/Education/ESC-Prevention-of-CVD-Programme/Risk-assessment/SCORE2-Diabetes>
