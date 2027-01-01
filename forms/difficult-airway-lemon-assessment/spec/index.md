# LEMON & Mallampati Difficult Airway Assessment — Living Domain Specification

## 1. Purpose

Public-domain implementation of the LEMON airway assessment method (Reed et al., Emerg Med J 2005; Walls Manual of Emergency Airway Management; DAS guidelines).

## 2. Data Model

Stored in PostgreSQL schema `difficult_airway_lemon_assessment` with relational tables `patient`, `clinician`, `lemon_airway`, `lemon_airway_grade`, `lemon_airway_grade_rule`, and `lemon_airway_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Scores five LEMON anatomical domains (0–10): **Low risk (0–1)**, **Moderate risk (2–4)**, **High risk (>=5)**, with immediate CICO alert on upper airway obstruction.

Points follow Reed 2005: external features 0–4, abnormal 3-3-2 distances 0–3, Mallampati III or IV 1, obstruction 1, restricted neck 1. Airway obstruction is `high-difficult-airway-risk` whatever the total; severe obesity is not scored but is flagged and never gives the low band. The band cut-offs are this form's own.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `airway-obstruction-alert`, `incomplete-assessment`, `other`.

## 5. References

- Reed MJ, Dunn MJG, McKeown DW. Can an airway assessment score predict difficulty at intubation in the emergency department? Emerg Med J. 2005;22(2):99–102.
- Frerk C et al. Difficult Airway Society 2015 guidelines for management of unanticipated difficult intubation in adults. Br J Anaesth. 2015;115(6):827–848.
