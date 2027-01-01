# LDL Cholesterol Calculator (Friedewald & NIH Sampson 2020) — Living Domain Specification

## 1. Purpose

Public-domain lipid calculator implementing Friedewald (Clin Chem 1972) and the NIH Sampson Equation (Sampson et al., JAMA Cardiol 2020) with Familial Hypercholesterolaemia (>=4.9 mmol/L) screening alerts.

## 2. Data Model

Stored in PostgreSQL schema `friedewald_and_sampson_ldl_cholesterol_calculator` with relational tables `patient`, `clinician`, `ldl_cholesterol`, `ldl_cholesterol_grade`, `ldl_cholesterol_grade_rule`, and `ldl_cholesterol_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes **LDL-C (mmol/L)** (Friedewald when TG < 4.5 mmol/L; NIH Sampson 2020 when TG >= 4.5 mmol/L) and **Non-HDL-C** (`TC − HDL`): **Optimal/near-optimal (<3.0)**, **Elevated (3.0–4.89)**, **Very high / FH screen (>=4.9)**.

LDL-C and the band are withheld, never clamped to zero, when:

- HDL-C is not below total cholesterol (impossible; non-HDL-C is withheld too);
- triglycerides are above 800 mg/dL (9.03 mmol/L), the limit up to which the Sampson equation is validated; or
- the equation gives zero or less.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `hypertriglyceridaemia-sampson-switch`, `familial-hypercholesterolaemia-screen`, `incomplete-assessment`, `other`.

## 5. References

- Friedewald WT, Levy RI, Fredrickson DS. Estimation of the concentration of low-density lipoprotein cholesterol in plasma, without use of the preparative ultracentrifuge. Clin Chem. 1972;18(6):499–502.
- Sampson M et al. A New Equation for Calculation of Low-Density Lipoprotein Cholesterol in Patients With Normolipidemia and/or Hypertriglyceridemia. JAMA Cardiol. 2020;5(5):540–548.
