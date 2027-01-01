# Home Blood Pressure Monitoring (HBPM) Average Calculator (NICE NG136) — Living Domain Specification

## 1. Purpose

Public-domain primary-care hypertension calculator aligned with NICE Guideline NG136 (Hypertension in adults) home blood pressure monitoring rules.

## 2. Data Model

Stored in PostgreSQL schema `home_blood_pressure_monitoring_average_calculator` with relational tables `patient`, `clinician`, `hbpm_average`, `hbpm_average_grade`, `hbpm_average_grade_rule`, and `hbpm_average_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Excludes Day 1 and averages Days 2–5 seated home BP means: **Normotensive (<135/85)**, **Stage 1 (135/85–149/94)**, **Stage 2 (>=150/95)**, **Severe / same-day review (>=180/120 mean or peak)**.

A reading of 180 systolic or 120 diastolic or more on any entered day gives the severe band and its flag at once, without waiting for the other days.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `severe-hypertension-emergency`, `incomplete-assessment`, `other`.

## 5. References

- NICE Guideline NG136: Hypertension in adults: diagnosis and management (2019 / updated 2023; HBPM diagnostic thresholds).
- British and Irish Hypertension Society (BIHS) Home Blood Pressure Monitoring Protocol.
