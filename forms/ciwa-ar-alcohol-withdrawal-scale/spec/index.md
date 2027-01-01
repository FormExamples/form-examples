# CIWA-Ar Alcohol Withdrawal Scale — Living Domain Specification

## 1. Purpose

Public-domain implementation of the Revised Clinical Institute Withdrawal Assessment for Alcohol (CIWA-Ar; Sullivan et al., Br J Addict 1989; NICE CG100) for monitoring acute alcohol withdrawal severity.

## 2. Data Model

Stored in PostgreSQL schema `ciwa_ar_alcohol_withdrawal_scale` with relational tables `patient`, `clinician`, `ciwa_ar_scale`, `ciwa_ar_scale_grade`, `ciwa_ar_scale_grade_rule`, and `ciwa_ar_scale_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Scores nine symptoms 0–7 (nausea/vomiting, tremor, paroxysmal sweats, anxiety, agitation, tactile/auditory/visual disturbances, headache) plus orientation 0–4 (total 0–67). **Absent/Mild (0–9, complete only)**, **Moderate (10–19)**, **Severe (>=20)**.

Each of the nine symptoms is scored with any whole number from 0 to 7; a tactile, auditory or visual rating of 4 or more raises the perceptual disturbance flag.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `delirium-tremens-risk`, `perceptual-disturbance`, `incomplete-assessment`, `other`.

## 5. References

- Sullivan JT, Sykora K, Schneiderman J, Naranjo CA, Sellers EM. Assessment of alcohol withdrawal: the revised Clinical Institute Withdrawal Assessment for Alcohol scale (CIWA-Ar). Br J Addict. 1989;84(11):1353–1357.
- NICE Clinical Guideline CG100: Alcohol-use disorders: diagnosis and management of physical complications.
