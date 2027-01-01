# Target Heart Rate & Karvonen Training Zone Calculator — Living Domain Specification

## 1. Purpose

Public-domain exercise physiology and cardiac rehabilitation calculator implementing Tanaka Max HR (JACC 2001) and the Karvonen Heart Rate Reserve method (1957).

## 2. Data Model

Stored in PostgreSQL schema `target_heart_rate_and_karvonen_zone_calculator` with relational tables `patient`, `clinician`, `karvonen_hr_zone`, `karvonen_hr_zone_grade`, `karvonen_hr_zone_grade_rule`, and `karvonen_hr_zone_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `Max HR = 208 − 0.7 × Age`, `HRR = Max HR − Resting HR`, and `Target HR = Resting HR + HRR × (% / 100)`: **Light/rehab (<40%)**, **Moderate aerobic (40–59%)**, **Vigorous (>=60%, near-maximal from 90%)**, following the ACSM %HRR intensity classes (Garber et al. 2011). The intensity input accepts 30–95%. When the resting heart rate is at or above the predicted maximum (or intensity is above 100%), no target or band is given and a high-priority flag is raised.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `beta-blocker-hr-blunting`, `resting-tachycardia`, `incomplete-assessment`, `other`.

## 5. References

- Garber CE et al. Quantity and quality of exercise for developing and maintaining fitness in apparently healthy adults. Med Sci Sports Exerc. 2011;43(7):1334–1359.
- Tanaka H, Monahan KD, Seals DR. Age-predicted maximal heart rate revisited. J Am Coll Cardiol. 2001;37(1):153–156.
- Karvonen MJ, Kentala E, Mustala O. The effects of training on heart rate; a longitudinal study. Ann Med Exp Biol Fenn. 1957;35(3):307–315.
