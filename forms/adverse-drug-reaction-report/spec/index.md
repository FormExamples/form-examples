# Adverse Drug Reaction (ADR) Report & Naranjo Scale — Living Domain Specification

## 1. Purpose

Structured adverse drug reaction reporting form pairing ICH E2A seriousness classification with the published Naranjo Adverse Drug Reaction Probability Scale (Naranjo et al., Clin Pharmacol Ther 1981).

## 2. Data Model

Stored in PostgreSQL schema `adverse_drug_reaction_report` with relational tables `patient`, `clinician`, `adverse_drug_reaction`, `adverse_drug_reaction_grade`, `adverse_drug_reaction_grade_rule`, and `adverse_drug_reaction_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Scores the 10-item Naranjo ADR Probability Scale (range −4 to +13; complete assessment required): **Doubtful (<=0)**, **Possible (1–4)**, **Probable (5–8)**, **Definite (>=9)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `expedited-regulatory-report`, `incomplete-assessment`, `other`.

## 5. References

- Naranjo CA et al. A method for estimating the probability of adverse drug reactions. Clin Pharmacol Ther. 1981;30(2):239–245.
- MHRA Yellow Card Scheme & FDA MedWatch Pharmacovigilance Reporting Guidance.
