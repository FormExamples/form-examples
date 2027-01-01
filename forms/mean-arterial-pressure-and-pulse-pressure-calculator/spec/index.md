# Mean Arterial Pressure (MAP), Pulse Pressure & Shock Index Calculator — Living Domain Specification

## 1. Purpose

Public-domain emergency and critical-care haemodynamic calculator implementing MAP = (SBP + 2×DBP)/3, Pulse Pressure = SBP − DBP, and Shock Index = HR / SBP.

## 2. Data Model

Stored in PostgreSQL schema `mean_arterial_pressure_and_pulse_pressure_calculator` with relational tables `patient`, `clinician`, `map_shock_index`, `map_shock_index_grade`, `map_shock_index_grade_rule`, and `map_shock_index_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes **MAP (mmHg)**, **Pulse Pressure (mmHg)**, and **Shock Index (HR / SBP)**: **Normal perfusion** (systolic 90–179, diastolic < 120, MAP 65–110, pulse pressure at least a quarter of systolic, SI < 0.90), **Hypertensive elevation** (MAP > 110, systolic >= 180 or diastolic >= 120), **Haemodynamic instability / shock** (systolic < 90, MAP < 65 or SI >= 0.90).

Diastolic at or above systolic is impossible: no MAP, pulse pressure or band is derived from the pair, and a high-priority flag is raised. A narrow pulse pressure (below a quarter of systolic) withholds the normal band. MAP thresholds are compared before rounding.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `hypoperfusion-map-low`, `occult-shock-alert`, `incomplete-assessment`, `other`.

## 5. References

- Evans L et al. Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2021. Intensive Care Med. 2021;47(11):1181–1247.
- Rady MY et al. A comparison of the shock index and conventional vital signs to identify acute, critical illness in the emergency department. Ann Emerg Med. 1994;24(4):685–690.
