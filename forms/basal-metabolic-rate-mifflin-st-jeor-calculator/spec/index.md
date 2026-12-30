# Basal Metabolic Rate (Mifflin-St Jeor) & TDEE Calculator — Living Domain Specification

## 1. Purpose

Public-domain nutrition calculator implementing the Mifflin-St Jeor Equation (Am J Clin Nutr 1990) recommended by the Academy of Nutrition and Dietetics.

## 2. Data Model

Stored in PostgreSQL schema `basal_metabolic_rate_mifflin_st_jeor_calculator` with relational tables `patient`, `clinician`, `bmr_mifflin_tdee`, `bmr_mifflin_tdee_grade`, `bmr_mifflin_tdee_grade_rule`, and `bmr_mifflin_tdee_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `BMR = 10×Weight_kg + 6.25×Height_cm − 5×Age + (+5 male / −161 female)` and `TDEE = BMR × Activity Multiplier` (1.2 to 1.9): **Low (<1,800 kcal/day)**, **Standard (1,800–2,799)**, **High (>=2,800)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `refeeding-risk-caveat`, `incomplete-assessment`, `other`.

## 5. References

- Mifflin MD et al. A new predictive equation for resting energy expenditure in healthy individuals. Am J Clin Nutr. 1990;51(2):241–247.
- NICE Clinical Guideline CG32: Nutrition support for adults: oral nutrition support, enteral tube feeding and parenteral nutrition.
