# Scoring equations

This form uses the "hard CHD" Framingham equation published with the ATP III
cholesterol guideline. It predicts the 10-year risk of myocardial infarction or
coronary death. It is a continuous equation, not the ATP III point tables, so a
result can differ by a few percentage points from a paper score sheet.

It is not the model of Wilson et al. (1998), which predicts total CHD, uses risk
factor categories, and includes diabetes.

## Sources

- National Cholesterol Education Program (NCEP) Expert Panel. *Third Report
  of the Expert Panel on Detection, Evaluation, and Treatment of High Blood
  Cholesterol in Adults (Adult Treatment Panel III) final report.*
  Circulation 2002;106(25):3143-3421. NIH Publication No. 02-5215.
- Coefficients as printed for use in a trial: Amgen, statistical analysis plan for
  study 20130286, Framingham risk score appendix (NCT02634580), which cites the
  NHLBI ATP III calculator.
  <https://cdn.clinicaltrials.gov/large-docs/80/NCT02634580/SAP_001.pdf>

## Equation

Cholesterol in mg/dL, systolic pressure (SBP) in mmHg, natural logarithms.

```
risk = 1 - S ^ exp(L)
```

| Term | Men | Women |
| --- | --- | --- |
| ln(age) | 52.00961 | 31.764001 |
| ln(total cholesterol) | 20.014077 | 22.465206 |
| ln(HDL) | -0.905964 | -1.187731 |
| ln(SBP) | 1.305784 | 2.552905 |
| Treated for blood pressure, and SBP above 120 | 0.241549 | 0.420251 |
| Current smoker | 12.096316 | 13.07543 |
| ln(age) × ln(total cholesterol) | -4.605038 | -5.060998 |
| ln(age) × current smoker | -2.84367 | -2.996945 |
| ln(age) × ln(age) | -2.93323 | none |
| Constant | -172.300168 | -146.5933061 |
| Baseline survival S | 0.9402 | 0.98767 |

- **Treatment** adds its value once. It is not multiplied by ln(SBP).
- **Smoking by age**: the age in this term stops at 70 for men and 78 for women.

### Worked example

Man, 55, non-smoker, total cholesterol 213, HDL 50, SBP 140 on treatment:

```
L    = 208.420 + 107.301 - 3.544 + 6.453 + 0.242 - 98.937 - 47.104 - 172.300 = 0.530
risk = 1 - 0.9402 ^ exp(0.530) = 9.9%
```

## Categorization

Standard cut-points (ATP III §I-B):

- Low risk: < 10 %
- Intermediate risk: 10–19.9 %
- High risk: ≥ 20 %

## Eligibility and exclusions

Per ATP III §II-A:

- Adults aged 30–79 years.
- No history of CHD (prior MI, angina, coronary revascularization, or CHD
  death).
- No diabetes (diabetes is treated as a CHD risk equivalent in ATP III).
- No active lipid-lowering therapy at the time of measurement preferred.

## Unit conversion

- Total cholesterol mg/dL → mmol/L: divide by 38.67.
- HDL cholesterol mg/dL → mmol/L: divide by 38.67.

## Calibration and limitations

- The Framingham cohorts were mostly white and US-based (Framingham,
  Massachusetts). Calibration is poorer in non-white populations.
- The model does not include family history of premature CHD, eGFR,
  BMI, or ethnicity. These limitations motivated successor equations
  (Framingham General CVD 2008, ACC/AHA PCE 2013, AHA PREVENT 2023).
- Diabetes is **not** an input — patients with diabetes should instead be
  assessed with SCORE2-Diabetes (Europe) or PCE/PREVENT (US).
