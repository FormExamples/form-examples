# Ideal Body Weight (Devine), Adjusted BW & ARDS Tidal Volume Calculator — Living Domain Specification

## 1. Purpose

Public-domain critical-care and clinical-pharmacy calculator implementing the Devine IBW/ARDSNet PBW equation (1974 / ARDSNet NEJM 2000) and Adjusted Body Weight.

## 2. Data Model

Stored in PostgreSQL schema `ideal_and_adjusted_body_weight_calculator` with relational tables `patient`, `clinician`, `ibw_adjbw_calc`, `ibw_adjbw_calc_grade`, `ibw_adjbw_calc_grade_rule`, and `ibw_adjbw_calc_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `IBW/PBW = (50.0 male / 45.5 female) + 2.3 × (Height_in − 60)`, `AdjBW = IBW + 0.4 × (Actual − IBW)`, and `ARDS Vt = 6 mL/kg PBW`.

Bands, compared before any rounding: `use-actual-body-weight-underweight` when actual weight is below IBW (by any amount); `use-adjusted-body-weight` when actual weight is at least 1.2 × IBW; `aligned-with-ibw` otherwise.

The Devine equation starts at 5 ft. A height below 152.4 cm is an extrapolation, and raises a `medium` priority flag (`F-IBW-HEIGHT-001`, category `other`), whether or not the other inputs are answered. IBW is floored at 25 kg.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `adjusted-weight-dosing`, `incomplete-assessment`, `other`.

## 5. References

- Devine BJ. Gentamicin therapy. Drug Intell Clin Pharm. 1974;8:650–655.
- Acute Respiratory Distress Syndrome Network. Ventilation with Lower Tidal Volumes as Compared with Traditional Tidal Volumes for Acute Lung Injury and ARDS. N Engl J Med. 2000;342(18):1301–1308.
