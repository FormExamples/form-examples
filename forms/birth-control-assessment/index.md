# Birth Control Assessment

Contraceptive suitability evaluation using UK Medical Eligibility Criteria (UK MEC) categories with comprehensive risk profiling for DVT, cardiovascular disease, BMI, smoking, and migraine with aura.

## Scoring system

- **Instrument**: UK Medical Eligibility Criteria for Contraceptive Use, UKMEC 2016,
  amended September 2019 (FSRH). UKMEC 2025 has since replaced it: check the current
  edition before clinical use
- **Range**: UK MEC Category 1-4 for each of six methods
- **Categories**:
  - UK MEC 1: No restriction for use of the contraceptive method
  - UK MEC 2: Advantages of using the method generally outweigh the theoretical or proven risks
  - UK MEC 3: Theoretical or proven risks usually outweigh the advantages of using the method
  - UK MEC 4: Unacceptable health risk if the contraceptive method is used
- **Combined hormonal contraception (CHC)**: UK MEC has one column for the pill, the
  patch and the vaginal ring. The engine's `coc` result covers all three
- **Overall risk**: this form's own summary word for the highest category of any
  method (1 low, 2 moderate, 3 high, 4 critical). It is not part of UK MEC

### Missing answers

The engine recalculates BMI from the current height and weight, including
when restoring a draft. A saved BMI cannot fill in a missing measurement.
An invalid birth date leaves age unknown. If an unanswered question could
raise a method's category, the report withholds category 1 and labels
categories 2 and 3 as provisional. See the [grading rules](spec/index.md).

## Steps

| #   | Step                       |
| --- | -------------------------- |
| 1   | Demographics               |
| 2   | Menstrual History          |
| 3   | Contraceptive History      |
| 4   | Medical History            |
| 5   | Cardiovascular Risk Factors|
| 6   | Thromboembolism Risk       |
| 7   | Current Medications        |
| 8   | Lifestyle Assessment       |
| 9   | Contraceptive Preferences  |
| 10  | Clinical Recommendation    |

## Directory structure

```
birth-control-assessment/
  front-end-with-html/
  front-end-with-svelte/
```

## Technology

See [root index.md](../index.md) for technology stacks.
