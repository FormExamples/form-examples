# BASDAI — Bath Ankylosing Spondylitis Disease Activity Index

Public-domain implementation of the Bath Ankylosing Spondylitis Disease Activity Index (Garrett et al., J Rheumatol 1994).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `basdai-ankylosing-spondylitis-index`
- **Summary:** Six-item 0–10 patient-reported axial spondyloarthritis disease activity index with >= 4.0 NICE TA383 / ASAS-EULAR biologic eligibility threshold.
- **PostgreSQL schema:** `basdai_ankylosing_spondylitis_index`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `BASDAI = (Q1 + Q2 + Q3 + Q4 + (Q5 + Q6)/2) / 5` on a 0–10 scale: **Low activity (<4.0)**, **Active / biologic threshold (4.0–6.9)**, **Severe activity (>=7.0)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | BASDAI 6 numeric rating items (0–10, past week) | 1. Overall level of fatigue / tiredness (0–10), 2. Overall level of neck, back, or hip pain (0–10), 3. Overall level of pain/swelling in joints other than neck/back/hips (0–10), 4. Overall level of discomfort from areas tender to touch/pressure (0–10), 5. Overall level of morning stiffness from waking (0–10)... |
| 4 | Clinical notes | Clinical notes |

## References

- Garrett S et al. A new approach to defining disease status in ankylosing spondylitis: the Bath Ankylosing Spondylitis Disease Activity Index. J Rheumatol. 1994;21(12):2286–2291.
- NICE TA383: TNF-alpha inhibitors for ankylosing spondylitis and non-radiographic axial spondyloarthritis.
