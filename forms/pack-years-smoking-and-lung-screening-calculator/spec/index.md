# Smoking Pack-Years & Lung Cancer Screening Eligibility Calculator — Living Domain Specification

## 1. Purpose

Public-domain preventive medicine calculator computing pack-years and evaluating USPSTF 2021 annual low-dose CT (LDCT) lung cancer screening thresholds (age 50–80, >=20 pack-years, current or quit <=15 years).

## 2. Data Model

Stored in PostgreSQL schema `pack_years_smoking_and_lung_screening_calculator` with relational tables `patient`, `clinician`, `pack_years_lung`, `pack_years_lung_grade`, `pack_years_lung_grade_rule`, and `pack_years_lung_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `Pack-Years = (Cigarettes/day / 20) × Years Smoked`: **Low/no exposure (<10)**, **Moderate–heavy exposure (>=10, not LDCT eligible)**, **LDCT screening eligible (age 50–80, >=20 pack-years, current or quit <=15y)**.

Thresholds are compared on the unrounded value; the displayed value is rounded to one decimal place but never across 10 or 20. A status of "never" beside any cigarettes per day, years smoked or years since quitting above 0 is a contradiction: no pack-years, band or screening eligibility is given, and a `medium` flag (`F-SMK-CONTRA-001`, category `other`) is raised. Eligibility is USPSTF 2021 only; the UK NHS lung cancer screening criteria are not implemented.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `lung-cancer-screening-eligible`, `smoking-cessation-offer`, `incomplete-assessment`, `other`.

## 5. References

- US Preventive Services Task Force (USPSTF). Screening for Lung Cancer: USPSTF Recommendation Statement. JAMA. 2021;325(10):962–970.
- UK National Screening Committee / NHS Targeted Lung Health Checks Programme.
