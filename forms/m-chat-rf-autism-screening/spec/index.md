# M-CHAT-R/F Toddler Autism Screening — Living Domain Specification

## 1. Purpose

Implementation of the published M-CHAT-R/F two-stage toddler developmental screening questionnaire (Robins et al., Pediatrics 2014) for children aged 16 to 30 months — paediatric counterpart to the adult AQ-10 autism assessment.

## 2. Data Model

Stored in PostgreSQL schema `m_chat_rf_autism_screening` with relational tables `patient`, `clinician`, `mchat_rf_screening`, `mchat_rf_screening_grade`, `mchat_rf_screening_grade_rule`, and `mchat_rf_screening_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Scores 20 yes/no parent-report items (items 2, 5, and 12 are reverse-scored where `yes` = +1; all other 17 items score `no` = +1; total 0–20): **Low risk (0–2, complete only)**, **Medium risk (3–7, Follow-Up interview)**, **High risk (8–20, immediate referral)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `immediate-diagnostic-referral`, `follow-up-interview-needed`, `incomplete-assessment`, `other`.

## 5. References

- Robins DL et al. Validation of the Modified Checklist for Autism in Toddlers, Revised With Follow-up (M-CHAT-R/F). Pediatrics. 2014;133(1):37–45. (Free for clinical, research, and educational use with attribution: © 2009 Diana Robins, Deborah Fein, & Marianne Barton.)
