# PECARN Paediatric Head Injury Rule — Living Domain Specification

## 1. Purpose

Bedside implementation of the published PECARN Paediatric Head Injury / Trauma Algorithm (Kuppermann et al., Lancet 2009) with distinct validated decision trees for children under 2 years and children 2 years and older.

## 2. Data Model

Stored in PostgreSQL schema `pecarn_paediatric_head_injury_rule` with relational tables `patient`, `clinician`, `pecarn_head_injury_rule`, `pecarn_head_injury_rule_grade`, `pecarn_head_injury_rule_grade_rule`, and `pecarn_head_injury_rule_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Branches by age (`under-2` vs `2-and-older`). Any high-risk predictor (GCS <15 / altered mental status, palpable skull fracture [<2y], or basilar skull fracture [>=2y]) recommends CT (~4.3–4.4% ciTBI). Any intermediate-risk predictor recommends ED observation vs CT (~0.9% ciTBI). Zero predictors with complete age-specific fields classifies as `very-low-risk-no-ct` (<0.05% ciTBI).

A skull-fracture sign recorded as present for the other age branch (basilar skull fracture signs with `under-2`, or a palpable skull fracture with `2-and-older`), or either sign recorded with no age group, is flagged high priority. Unless a high-risk predictor of the selected branch is also present, the band is withheld (`''`): the age group or the finding may be wrong, so the child must not be classed as intermediate or very low risk.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `paediatric-ct-recommended`, `paediatric-obs-vs-ct`, `incomplete-assessment`, `other`.

## 5. References

- Kuppermann N et al. Identification of children at very low risk of clinically-important brain injuries after head trauma: a prospective cohort study. Lancet. 2009;374(9696):1160–1170.
