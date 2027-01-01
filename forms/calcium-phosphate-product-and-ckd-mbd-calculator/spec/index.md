# CKD-MBD Calcium-Phosphate Product (Ca × PO₄) Calculator — Living Domain Specification

## 1. Purpose

Public-domain nephrology mineral-bone disorder calculator aligned with KDIGO CKD-MBD Guidelines and KDOQI Ca × PO4 vascular calcification thresholds — pairing with Corrected Calcium and CKD Annual Review.

## 2. Data Model

Stored in PostgreSQL schema `calcium_phosphate_product_and_ckd_mbd_calculator` with relational tables `patient`, `clinician`, `ca_po4_ckd_mbd`, `ca_po4_ckd_mbd_grade`, `ca_po4_ckd_mbd_grade_rule`, and `ca_po4_ckd_mbd_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `Ca × PO4 (mmol²/L²)` and US equivalent (`mg²/dL²`): **Within KDIGO targets (<=4.4 & normal Ca/PO4)**, **Individual Ca/PO4 abnormality (<=4.4)**, **High vascular calcification risk (>4.4 mmol²/L² / >55 mg²/dL²)**.

Phosphate below 0.8 mmol/L is an individual abnormality, flagged high below 0.32 mmol/L. Corrected calcium above 3.5 or below 1.9 mmol/L raises a high-priority flag.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `vascular-calcification-risk`, `incomplete-assessment`, `other`.

## 5. References

- KDIGO 2017 Clinical Practice Guideline Update for the Diagnosis, Evaluation, Prevention, and Treatment of Chronic Kidney Disease–Mineral and Bone Disorder (CKD-MBD). Kidney Int Suppl. 2017.
- National Kidney Foundation KDOQI Clinical Practice Guidelines for Bone Metabolism and Disease in Chronic Kidney Disease.
