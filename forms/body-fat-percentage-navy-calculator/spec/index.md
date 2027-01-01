# US Navy Circumference Body Fat Percentage Calculator — Living Domain Specification

## 1. Purpose

Public-domain anthropometry calculator implementing the US Navy / Hodgdon-Beckett circumference body-density equations (Naval Health Research Center, 1984).

## 2. Data Model

Stored in PostgreSQL schema `body_fat_percentage_navy_calculator` with relational tables `patient`, `clinician`, `navy_body_fat`, `navy_body_fat_grade`, `navy_body_fat_grade_rule`, and `navy_body_fat_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes body fat % from sex-specific log10 circumference equations: **Below essential-fat floor (<5% men / <13% women)**, **Healthy / fitness range (5–24.9% men / 13–31.9% women)**, **Elevated / obesity range (>=25% men / >=32% women)**.

The male equation uses neck, waist and height; the female equation also uses the hip. The hip circumference is required only for women.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `low-essential-fat-warning`, `incomplete-assessment`, `other`.

## 5. References

- Hodgdon JA, Beckett MB. Prediction of percent body fat for U.S. Navy men and women from body circumferences and height. Naval Health Research Center Report 84-11 & 84-29 (1984).
- American Council on Exercise (ACE) Body Fat Percentage Norms & IOC Consensus Statement on RED-S (2023).
