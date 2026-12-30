# 4Ts Score for Heparin-Induced Thrombocytopenia (HIT) — Living Domain Specification

## 1. Purpose

Bedside implementation of the published 4Ts Score (Lo et al., J Thromb Haemost 2006; ASH 2018 HIT Guidelines) guiding immediate heparin cessation, alternative anticoagulation, and anti-PF4 immunoassay ordering.

## 2. Data Model

Stored in PostgreSQL schema `four_ts_score_for_heparin_induced_thrombocytopenia` with relational tables `patient`, `clinician`, `four_ts_hit_score`, `four_ts_hit_score_grade`, `four_ts_hit_score_grade_rule`, and `four_ts_hit_score_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums four domains each scored 0, 1, or 2 (total 0–8): **Low (0–3, complete only)**, **Intermediate (4–5)**, **High (6–8)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `stop-all-heparin`, `hit-thrombosis`, `incomplete-assessment`, `other`.

## 5. References

- Lo GK et al. Evaluation of pretest clinical score (4 T's) for the diagnosis of heparin-induced thrombocytopenia in two clinical settings. J Thromb Haemost. 2006;4(4):759–765.
- Cuker A et al. American Society of Hematology 2018 guidelines for management of venous thromboembolism: heparin-induced thrombocytopenia. Blood Adv. 2018;2(22):3360–3392.
