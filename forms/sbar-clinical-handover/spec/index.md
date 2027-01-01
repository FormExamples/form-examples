# SBAR Clinical Handover & Escalation — Living Domain Specification

## 1. Purpose

Structured clinical communication and shift-handover tool based on the NHS England / IHI SBAR framework, checking all four handover domains, escalation urgency, closed-loop read-back, and pending critical investigations.

## 2. Data Model

Stored in PostgreSQL schema `sbar_clinical_handover` with relational tables `patient`, `clinician`, `sbar_clinical_handover`, `sbar_clinical_handover_grade`, `sbar_clinical_handover_grade_rule`, and `sbar_clinical_handover_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Scores SBAR section completeness (0–4) and escalation urgency (`routine-complete`, `urgent-handover`, `immediate-escalation`), flagging missing read-back confirmation or pending critical results.

`routine-complete` needs the read-back confirmed; with it recorded as not done, no band is given.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `immediate-bedside-escalation`, `missing-read-back`, `pending-critical-results`, `incomplete-assessment`, `other`.

## 5. References

- NHS England / NHS Institute for Innovation and Improvement: SBAR Implementation and Training Guide.
- Institute for Healthcare Improvement (IHI): SBAR Tool: Situation-Background-Assessment-Recommendation.
