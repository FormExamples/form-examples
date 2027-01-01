# STOP-BANG Sleep Apnoea Screening Questionnaire — Living Domain Specification

## 1. Purpose

Implementation of the STOP-Bang questionnaire, © University Health Network, all rights reserved (permission is needed to use it); (Chung et al., Anesthesiology 2008 / 2012) — pairing directly with Sleep Study Test Request/Result and Pre-Operative Assessment.

## 2. Data Model

Stored in PostgreSQL schema `stop_bang_sleep_apnoea_screening` with relational tables `patient`, `clinician`, `stop_bang_screen`, `stop_bang_screen_grade`, `stop_bang_screen_grade_rule`, and `stop_bang_screen_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 8 binary STOP-BANG items (0–8): **Low risk (0–2)**, **Intermediate risk (3–4)**, **High risk (5–8, or 2 or more of the 4 STOP items with male sex, BMI >35 or neck >40 cm)**, the published two-step rule, which also raises the perioperative flag.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `perioperative-osa-precaution`, `incomplete-assessment`, `other`.

## 5. References

- Chung F et al. STOP questionnaire: a tool to screen patients for obstructive sleep apnea. Anesthesiology. 2008;108(5):812–821.
- Chung F et al. High STOP-Bang score indicates a high probability of obstructive sleep apnoea. Br J Anaesth. 2012;108(5):768–775.
