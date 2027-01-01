# Westley Croup Severity Score — Living Domain Specification

## 1. Purpose

Public-domain implementation of the Westley Croup Score (Westley et al., Am J Dis Child 1978) — pairing with Paediatric Early Warning Score (PEWS) and FLACC.

## 2. Data Model

Stored in PostgreSQL schema `westley_croup_score` with relational tables `patient`, `clinician`, `westley_croup`, `westley_croup_grade`, `westley_croup_grade_rule`, and `westley_croup_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 5 clinical parameters (0–17): **Mild (0–2)**, **Moderate (3–5)**, **Severe (6–11)**, **Impending respiratory failure (12–17)**.

**Danger-sign override.** Altered consciousness, or cyanosis (with agitation or at rest), gives `impending-respiratory-failure` whatever the total, also when other items are unanswered (rule `R-WC-DANGER`, 0 points; the score stays the arithmetic total). Each of these alone scores only 4 or 5, which would otherwise read as moderate croup.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `critical-upper-airway`, `incomplete-assessment`, `other`.

## 5. References

- Westley CR, Cotton EK, Brooks JG. Nebulized racemic epinephrine by IPPB for the treatment of croup: a double-blind study. Am J Dis Child. 1978;132(5):484–487.
- NICE Clinical Knowledge Summaries (CKS): Croup.
