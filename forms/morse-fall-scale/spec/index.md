# Morse Fall Scale (Inpatient Fall Risk) — Living Domain Specification

## 1. Purpose

Public-domain implementation of the Morse Fall Scale (Morse, Morse & Tylko, Can J Aging 1989; AHRQ Preventing Falls in Hospitals Toolkit) — companion to Fall Risk Assessment.

## 2. Data Model

Stored in PostgreSQL schema `morse_fall_scale` with relational tables `patient`, `clinician`, `morse_fall_scale`, `morse_fall_scale_grade`, `morse_fall_scale_grade_rule`, and `morse_fall_scale_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 6 weighted nursing indicators (0–125): **Low risk (0–24)**, **Moderate risk (25–44)**, **High risk (>=45)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `high-fall-bundle-required`, `incomplete-assessment`, `other`.

## 5. References

- Morse JM, Morse RM, Tylko SJ. Development of a scale to identify the fall-prone patient. Can J Aging. 1989;8(4):366–377.
- AHRQ Preventing Falls in Hospitals: A Toolkit for Improving Quality of Care.
