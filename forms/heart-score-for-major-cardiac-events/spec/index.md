# HEART Score for Major Cardiac Events — Living Domain Specification

## 1. Purpose

Bedside implementation of the published HEART Score (Six et al., 2008; Backus et al., 2013) scoring History, ECG, Age, Risk factors, and Troponin (each 0–2 points, total 0–10) for adults presenting with undifferentiated chest pain.

## 2. Data Model

Stored in PostgreSQL schema `heart_score_for_major_cardiac_events` with relational tables `patient`, `clinician`, `heart_score`, `heart_score_grade`, `heart_score_grade_rule`, and `heart_score_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums five domains each scored 0, 1, or 2 (total 0–10): **Low risk (0–3):** 0.9–1.7% 6-week MACE (complete assessment required). **Moderate risk (4–6):** 12–17% MACE. **High risk (7–10):** 50–65% MACE.

A raised troponin (either category) or significant ST-segment deviation excludes the low-risk band whatever the total (HEART Pathway): a total of 0–3 with either finding is graded **moderate-risk** (admit/observe for serial troponins), with rule `R-HEART-OVERRIDE`, also when the assessment is incomplete.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `significant-st-deviation`, `elevated-troponin`, `incomplete-assessment`, `other`.

## 5. References

- Six AJ, Backus BE, Kelder JC. Chest pain in the emergency room: value of the HEART score. Neth Heart J. 2008;16(6):191–196.
- Backus BE et al. A prospective validation of the HEART score for chest pain patients at the emergency department. Int J Cardiol. 2013;168(3):2153–2158.
