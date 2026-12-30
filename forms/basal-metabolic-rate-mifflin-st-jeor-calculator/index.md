# Basal Metabolic Rate (Mifflin-St Jeor) & TDEE Calculator

Public-domain nutrition calculator implementing the Mifflin-St Jeor Equation (Am J Clin Nutr 1990) recommended by the Academy of Nutrition and Dietetics.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `basal-metabolic-rate-mifflin-st-jeor-calculator`
- **Summary:** Dietetics energy-requirement calculator computing Mifflin-St Jeor Basal Metabolic Rate and Total Daily Energy Expenditure (kcal/day) with NICE CG32 refeeding-risk guard.
- **PostgreSQL schema:** `basal_metabolic_rate_mifflin_st_jeor_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `BMR = 10×Weight_kg + 6.25×Height_cm − 5×Age + (+5 male / −161 female)` and `TDEE = BMR × Activity Multiplier` (1.2 to 1.9): **Low (<1,800 kcal/day)**, **Standard (1,800–2,799)**, **High (>=2,800)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Anthropometrics & activity level | Age (years), Body weight (kg), Height (cm), Biological sex, Activity multiplier |
| 4 | Clinical notes | Clinical notes |

## References

- Mifflin MD et al. A new predictive equation for resting energy expenditure in healthy individuals. Am J Clin Nutr. 1990;51(2):241–247.
- NICE Clinical Guideline CG32: Nutrition support for adults: oral nutrition support, enteral tube feeding and parenteral nutrition.
