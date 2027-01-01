# Preterm Infant Corrected Gestational Age Calculator — Living Domain Specification

## 1. Purpose

Public-domain paediatric developmental calculator aligned with RCPCH UK-WHO preterm growth guidance and AAP / UK Green Book immunization rules.

## 2. Data Model

Stored in PostgreSQL schema `corrected_gestational_age_preterm_calculator` with relational tables `patient`, `clinician`, `preterm_corr_age`, `preterm_corr_age_grade`, `preterm_corr_age_grade_rule`, and `preterm_corr_age_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `Corrected Age (weeks) = max(0, Chronological_Weeks − (40 − GA_at_Birth))` for infants born `< 37 weeks` (no adjustment at `>= 37 weeks`).

Corrected age is negative before the due date. Past 24 months corrected (born before 32 weeks) or 12 months (32–36 weeks) the advice is to use chronological age.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `immunization-chronological-rule`, `incomplete-assessment`, `other`.

## 5. References

- RCPCH UK-WHO Growth Charts (0–4 years): Gestational age correction for preterm infants (<32w to 2 years; 32–36w to 1 year).
- UKHSA Green Book / CDC ACIP General Best Practice Guidelines: Vaccination of Preterm Infants (chronological age).
