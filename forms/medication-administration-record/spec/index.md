# Inpatient Medication Administration Record (MAR) Safety Check — Living Domain Specification

## 1. Purpose

Inpatient nursing medication-safety record implementing ISMP High-Alert Medications and NHS Patient Safety Alert (NPSA/2010/RRR009) omitted-critical-medicine guardrails — pairing with Medication Reconciliation and Structured Medication Review.

## 2. Data Model

Stored in PostgreSQL schema `medication_administration_record` with relational tables `patient`, `clinician`, `mar_safety_record`, `mar_safety_record_grade`, `mar_safety_record_grade_rule`, and `mar_safety_record_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Scores 4 mandatory medication-safety checks (0–4; complete assessment required for safe clearance): **Safe administration complete (4/4)**, **Safety check gap — hold (2–3)**, **Critical safety stop (0–1)**.

An omitted critical dose is always `critical-medication-safety-stop`, whatever the other answers.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `omitted-critical-medicine`, `high-alert-double-check-missing`, `incomplete-assessment`, `other`.

## 5. References

- ISMP List of High-Alert Medications in Acute Care Settings (2024).
- NHS National Patient Safety Agency Rapid Response Report NPSA/2010/RRR009: Reducing harm from omitted and delayed medicines in hospital.
