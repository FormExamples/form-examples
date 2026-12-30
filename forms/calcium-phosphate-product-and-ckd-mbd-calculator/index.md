# CKD-MBD Calcium-Phosphate Product (Ca × PO₄) Calculator

Public-domain nephrology mineral-bone disorder calculator aligned with KDIGO CKD-MBD Guidelines and KDOQI Ca × PO4 vascular calcification thresholds — pairing with Corrected Calcium and CKD Annual Review.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `calcium-phosphate-product-and-ckd-mbd-calculator`
- **Summary:** Calculates serum Calcium × Phosphate product (mmol²/L² and mg²/dL²) in CKD Stage 4–5 and dialysis to flag vascular calcification risk (> 4.4 mmol²/L² / > 55 mg²/dL²).
- **PostgreSQL schema:** `calcium_phosphate_product_and_ckd_mbd_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `Ca × PO4 (mmol²/L²)` and US equivalent (`mg²/dL²`): **Within KDIGO targets (<=4.4 & normal Ca/PO4)**, **Individual Ca/PO4 abnormality (<=4.4)**, **High vascular calcification risk (>4.4 mmol²/L² / >55 mg²/dL²)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Corrected calcium & serum phosphate (SI mmol/L) | Corrected serum calcium (mmol/L; divide mg/dL by 4.01), Serum phosphate (mmol/L; divide mg/dL by 3.10) |
| 4 | Clinical notes | Clinical notes |

## References

- KDIGO 2017 Clinical Practice Guideline Update for the Diagnosis, Evaluation, Prevention, and Treatment of Chronic Kidney Disease–Mineral and Bone Disorder (CKD-MBD). Kidney Int Suppl. 2017.
- National Kidney Foundation KDOQI Clinical Practice Guidelines for Bone Metabolism and Disease in Chronic Kidney Disease.
