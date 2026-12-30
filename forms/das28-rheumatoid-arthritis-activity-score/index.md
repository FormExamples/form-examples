# DAS28-ESR Rheumatoid Arthritis Disease Activity Score

Public-domain implementation of the DAS28-ESR formula (Prevoo et al., Arthritis Rheum 1995; EULAR/NICE NG100 treat-to-target guidelines) — companion to Rheumatology Assessment.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `das28-rheumatoid-arthritis-activity-score`
- **Summary:** Published 28-joint composite rheumatoid arthritis activity formula classifying Remission (<2.6), Low (2.6–3.2), Moderate (3.2–5.1), and High (>5.1).
- **PostgreSQL schema:** `das28_rheumatoid_arthritis_activity_score`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `DAS28-ESR = 0.56*sqrt(TJC28) + 0.28*sqrt(SJC28) + 0.70*ln(ESR) + 0.014*GH`: **Remission (<2.6)**, **Low (2.6–3.2)**, **Moderate (>3.2–5.1)**, **High (>5.1)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | 28-joint counts, ESR & Patient Global VAS | Tender joint count (0–28), Swollen joint count (0–28), ESR (mm/hr), Patient Global Health VAS (0–100 mm) |
| 4 | Clinical notes | Clinical notes |

## References

- Prevoo ML et al. Modified disease activity scores that include twenty-eight-joint counts. Development and validation in a prospective longitudinal study of patients with rheumatoid arthritis. Arthritis Rheum. 1995;38(1):44–48.
- NICE Guideline NG100: Rheumatoid arthritis in adults: management (2018 / updated 2020).
