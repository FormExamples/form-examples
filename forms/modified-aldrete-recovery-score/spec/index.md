# Modified Aldrete Post-Anaesthesia Recovery Score — Living Domain Specification

## 1. Purpose

Public-domain implementation of the Modified Aldrete Score (Aldrete, J Clin Anesth 1995) — direct physiological discharge gate companion to Post-Anaesthesia Care Unit Record.

## 2. Data Model

Stored in PostgreSQL schema `modified_aldrete_recovery_score` with relational tables `patient`, `clinician`, `modified_aldrete`, `modified_aldrete_grade`, `modified_aldrete_grade_rule`, and `modified_aldrete_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 5 physiological domains (0–2 each, total 0–10; higher is more recovered and requires complete scoring): **Ready for PACU discharge (9–10)**, **Continue PACU monitoring (7–8)**, **Urgent anaesthetic review (0–6)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `zero-domain-bar`, `incomplete-assessment`, `other`.

## 5. References

- Aldrete JA. The post-anesthesia recovery score revisited. J Clin Anesth. 1995;7(1):89–91.
- Association of Anaesthetists. Immediate Post-anaesthesia Recovery 2013.
