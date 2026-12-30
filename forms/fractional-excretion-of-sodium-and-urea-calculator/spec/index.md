# Fractional Excretion of Sodium (FENa) & Urea (FEUrea) Calculator — Living Domain Specification

## 1. Purpose

Public-domain nephrology calculator implementing FENa (Espinel, JAMA 1976) and FEUrea (Carvounis et al., Kidney Int 2002) with automatic diuretic-exposure routing.

## 2. Data Model

Stored in PostgreSQL schema `fractional_excretion_of_sodium_and_urea_calculator` with relational tables `patient`, `clinician`, `fena_feurea_calc`, `fena_feurea_calc_grade`, `fena_feurea_calc_grade_rule`, and `fena_feurea_calc_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Off diuretics uses **FENa** (`<1%` pre-renal, `1–2%` indeterminate, `>2%` intrinsic ATN). On diuretics switches automatically to **FEUrea** (`<=35%` pre-renal, `36–50%` indeterminate, `>50%` intrinsic ATN).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `diuretic-fena-caveat`, `incomplete-assessment`, `other`.

## 5. References

- Espinel CH. The FENa test. Use in the differential diagnosis of acute renal failure. JAMA. 1976;236(6):579–581.
- Carvounis CP, Nisar S, Guro-Razuman S. Significance of the fractional excretion of urea in the differential diagnosis of acute renal failure. Kidney Int. 2002;62(6):2223–2229.
