# FIB-4 Index for Liver Fibrosis — Living Domain Specification

## 1. Purpose

Point-of-care calculator implementing the published FIB-4 Index (Sterling et al., Hepatology 2006; EASL/BSG/AASLD MASLD pathways) — companion to Child-Pugh and MELD scores.

## 2. Data Model

Stored in PostgreSQL schema `fib_4_index_for_liver_fibrosis` with relational tables `patient`, `clinician`, `fib4_liver_fibrosis`, `fib4_liver_fibrosis_grade`, `fib4_liver_fibrosis_grade_rule`, and `fib4_liver_fibrosis_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `FIB-4 = (Age × AST) / (Platelets × sqrt(ALT))` rounded to 2 decimal places. Low-risk threshold is `< 1.30` for age < 65 years and `< 2.00` for age >= 65 years (McPherson et al., 2017). **Low risk (<1.30 / <2.00)**, **Indeterminate (1.30/2.00–2.67)**, **High risk (>2.67)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `advanced-fibrosis-risk`, `second-tier-testing-needed`, `age-interpretation-caveat`, `incomplete-assessment`, `other`.

## 5. References

- Sterling RK et al. Development of a simple noninvasive index to predict significant fibrosis in patients with HIV/HCV coinfection. Hepatology. 2006;43(6):1317–1325.
- McPherson S et al. Age as a confounding factor for the accurate non-invasive diagnosis of advanced NAFLD fibrosis. Am J Gastroenterol. 2017;112(5):740–751.
- EASL-EASD-EASO Clinical Practice Guidelines on the management of metabolic dysfunction-associated steatotic liver disease (MASLD), 2024.
