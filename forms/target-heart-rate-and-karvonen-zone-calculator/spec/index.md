# Target Heart Rate & Karvonen Training Zone Calculator — Living Domain Specification

## 1. Purpose

Public-domain exercise physiology and cardiac rehabilitation calculator implementing Tanaka Max HR (JACC 2001) and the Karvonen Heart Rate Reserve method (1957).

## 2. Data Model

Stored in PostgreSQL schema `target_heart_rate_and_karvonen_zone_calculator` with relational tables `patient`, `clinician`, `karvonen_hr_zone`, `karvonen_hr_zone_grade`, `karvonen_hr_zone_grade_rule`, and `karvonen_hr_zone_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `Max HR = 208 − 0.7 × Age`, `HRR = Max HR − Resting HR`, and `Target HR = Resting HR + HRR × (% / 100)`: **Light/rehab (<60%)**, **Moderate aerobic (60–79%)**, **Vigorous (>=80%)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `beta-blocker-hr-blunting`, `resting-tachycardia`, `incomplete-assessment`, `other`.

## 5. References

- Tanaka H, Monahan KD, Seals DR. Age-predicted maximal heart rate revisited. J Am Coll Cardiol. 2001;37(1):153–156.
- Karvonen MJ, Kentala E, Mustala O. The effects of training on heart rate; a longitudinal study. Ann Med Exp Biol Fenn. 1957;35(3):307–315.
