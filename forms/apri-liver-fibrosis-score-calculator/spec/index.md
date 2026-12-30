# APRI — AST-to-Platelet Ratio Index Calculator — Living Domain Specification

## 1. Purpose

Public-domain hepatology calculator implementing the APRI Score (Wai et al., Hepatology 2003; WHO 2024 Hepatitis B & C Guidelines) — companion to FIB-4, Child-Pugh, MELD, and UKELD.

## 2. Data Model

Stored in PostgreSQL schema `apri_liver_fibrosis_score_calculator` with relational tables `patient`, `clinician`, `apri_fibrosis`, `apri_fibrosis_grade`, `apri_fibrosis_grade_rule`, and `apri_fibrosis_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `APRI = ((AST / AST_ULN) / Platelets_10^9/L) × 100`: **Low (<0.50)**, **Indeterminate (0.50–1.49)**, **Significant fibrosis (1.50–1.99)**, **High probability of cirrhosis (>=2.00)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `advanced-fibrosis-cirrhosis-alert`, `incomplete-assessment`, `other`.

## 5. References

- Wai CT et al. A simple noninvasive index can predict both significant fibrosis and cirrhosis in patients with chronic hepatitis C. Hepatology. 2003;38(2):518–526.
- World Health Organization (WHO). Guidelines for the prevention, diagnosis, care and treatment for people with chronic hepatitis B infection (2024).
