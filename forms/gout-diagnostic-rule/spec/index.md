# Acute Gout Clinical Diagnostic Rule (Janssens) — Living Domain Specification

## 1. Purpose

Public-domain implementation of the Janssens Acute Gout Diagnostic Rule (Janssens et al., Arch Intern Med 2010; NICE NG219 gout diagnosis guideline).

## 2. Data Model

Stored in PostgreSQL schema `gout_diagnostic_rule` with relational tables `patient`, `clinician`, `gout_diagnostic`, `gout_diagnostic_grade`, `gout_diagnostic_grade_rule`, and `gout_diagnostic_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 7 weighted items (0–13 in 0.5-point steps): **Low probability (<=4.0)**, **Intermediate — aspirate joint (4.5–7.5)**, **High probability (>=8.0)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

The septic arthritis caveat is raised when the score is 4.5 or more, or when the joint is red at any score: a low probability of gout does not make a red joint safe (NICE NG219 1.1.3 and 1.1.4).

Allowed flag categories: `septic-arthritis-caveat`, `incomplete-assessment`, `other`.

## 5. References

- Janssens HJ et al. A diagnostic rule for acute gouty arthritis in primary care without joint fluid analysis. Arch Intern Med. 2010;170(13):1120–1126.
- NICE Guideline NG219: Gout: diagnosis and management (2022).
