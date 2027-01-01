# Kidney Failure Risk Equation (KFRE 4-Variable) — Living Domain Specification

## 1. Purpose

Point-of-care calculator implementing the published Tangri 4-variable Kidney Failure Risk Equation (Tangri et al., JAMA 2011; recalibrated non-North American baseline survival per Tangri et al., JAMA 2016 and NICE NG203).

## 2. Data Model

Stored in PostgreSQL schema `kidney_failure_risk_equation` with relational tables `patient`, `clinician`, `kidney_failure_risk`, `kidney_failure_risk_grade`, `kidney_failure_risk_grade_rule`, and `kidney_failure_risk_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes 2-year and 5-year predicted percentage risk of ESRD/KRT from age, sex, eGFR, and urine ACR (mg/mmol converted to mg/g via ×8.84). Primary score is 5-year risk (%): **Low (<3.0%)**, **Moderate (3.0–4.9%)**, **High (>=5.0%, NICE NG203 nephrology referral threshold)**. Also flags 2-year risk >=20% for KRT planning.

Urine ACR >=70 mg/mmol is a NICE NG203 nephrology referral criterion on its own (unless known to be caused by diabetes and already appropriately treated; the form does not record diabetes). It raises a high-priority `nephrology-referral-indicated` flag even when the equation cannot be calculated, and a calculated result below 5% is banded **high-risk** (refer), not low or moderate.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `nephrology-referral-indicated`, `krt-planning-indicated`, `outside-validated-range`, `incomplete-assessment`, `other`.

## 5. References

- Tangri N et al. A predictive model for progression of chronic kidney disease to kidney failure. JAMA. 2011;305(15):1553–1559.
- Tangri N et al. Multinational Assessment of Accuracy of Equations for Predicting Risk of Kidney Failure: A Meta-analysis. JAMA. 2016;315(2):164–174.
- NICE Guideline NG203: Chronic kidney disease: assessment and management (5% 5-year KFRE referral rule).
