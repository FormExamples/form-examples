# Maddrey's Discriminant Function for Alcoholic Hepatitis — Living Domain Specification

## 1. Purpose

Public-domain implementation of Maddrey's Discriminant Function (Maddrey et al., Gastroenterology 1978; EASL/AASLD alcoholic hepatitis guidelines) — completing the hepatology suite alongside Child-Pugh, MELD, and FIB-4.

## 2. Data Model

Stored in PostgreSQL schema `maddrey_discriminant_function_for_alcoholic_hepatitis` with relational tables `patient`, `clinician`, `maddrey_mdf`, `maddrey_mdf_grade`, `maddrey_mdf_grade_rule`, and `maddrey_mdf_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `mDF = 4.6 × (Patient PT − Control PT) + (Bilirubin µmol/L / 17.1)`. **Non-severe (< 32, complete only)** vs **Severe alcoholic hepatitis (>= 32)** with mandatory pre-steroid infection-screen guardrail.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `corticosteroid-evaluation`, `infection-screen-required`, `incomplete-assessment`, `other`.

## 5. References

- Maddrey WC et al. Corticosteroid therapy of alcoholic hepatitis. Gastroenterology. 1978;75(2):193–199.
- EASL Clinical Practice Guidelines: Management of alcohol-related liver disease. J Hepatol. 2018;69(1):154–181.
