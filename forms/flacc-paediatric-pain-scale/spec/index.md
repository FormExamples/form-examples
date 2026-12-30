# FLACC Paediatric Pain Scale — Living Domain Specification

## 1. Purpose

Bedside implementation of the published FLACC Scale (Merkel et al., Pediatr Nurs 1997) scoring five behavioural domains (0–2 each, total 0–10) to guide paediatric analgesia.

## 2. Data Model

Stored in PostgreSQL schema `flacc_paediatric_pain_scale` with relational tables `patient`, `clinician`, `flacc_pain_scale`, `flacc_pain_scale_grade`, `flacc_pain_scale_grade_rule`, and `flacc_pain_scale_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums Face, Legs, Activity, Cry, and Consolability (0–2 each, total 0–10): **Relaxed/comfortable (0, complete only)**, **Mild discomfort (1–3)**, **Moderate pain (4–6)**, **Severe discomfort/pain (7–10)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `severe-paediatric-pain`, `incomplete-assessment`, `other`.

## 5. References

- Merkel SI, Voepel-Lewis T, Shayevitz JR, Malviya S. The FLACC: a behavioral scale for scoring postoperative pain in young children. Pediatr Nurs. 1997;23(3):293–297.
- RCPCH / APAGBI Good Practice in Postoperative and Procedural Pain Management.
