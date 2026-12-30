# QTc Interval Calculator (Fridericia & Bazett) — Living Domain Specification

## 1. Purpose

Open mathematical ECG safety calculator implementing Fridericia (QT / RR^(1/3)) and Bazett (QT / RR^(1/2)) rate-correction formulas per AHA/ACCF/HRS and FDA cardiac safety guidance.

## 2. Data Model

Stored in PostgreSQL schema `qtc_interval_calculator` with relational tables `patient`, `clinician`, `qtc_calculation`, `qtc_calculation_grade`, `qtc_calculation_grade_rule`, and `qtc_calculation_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes primary **Fridericia QTc (ms)** (`QT / cbrt(60 / HR)`) and reports Bazett QTc (`QT / sqrt(60 / HR)`): **Normal** (<450 ms male / <460 ms female), **Prolonged** (450/460–499 ms), **Critical TdP risk** (>=500 ms).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `torsades-risk`, `qt-prolonging-medication`, `rate-correction-note`, `incomplete-assessment`, `other`.

## 5. References

- Rautaharju PM et al. AHA/ACCF/HRS Recommendations for the Standardization and Interpretation of the Electrocardiogram: Part IV: The ST Segment, T and U Waves, and the QT Interval. Circulation. 2009;119(10):e241–e250.
- Vandenberk B et al. Which QT Correction Formulae to Use for QT Monitoring? J Am Heart Assoc. 2016;5(6):e003264.
