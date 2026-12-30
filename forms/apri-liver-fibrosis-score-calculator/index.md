# APRI — AST-to-Platelet Ratio Index Calculator

Public-domain hepatology calculator implementing the APRI Score (Wai et al., Hepatology 2003; WHO 2024 Hepatitis B & C Guidelines) — companion to FIB-4, Child-Pugh, MELD, and UKELD.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `apri-liver-fibrosis-score-calculator`
- **Summary:** World Health Organization non-invasive liver fibrosis and cirrhosis calculator (((AST ÷ ULN) ÷ Platelets) × 100) for viral hepatitis and chronic liver disease.
- **PostgreSQL schema:** `apri_liver_fibrosis_score_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `APRI = ((AST / AST_ULN) / Platelets_10^9/L) × 100`: **Low (<0.50)**, **Indeterminate (0.50–1.49)**, **Significant fibrosis (1.50–1.99)**, **High probability of cirrhosis (>=2.00)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | AST, lab ULN & platelet count | Serum AST (U/L), Lab AST upper limit of normal (U/L; typically 40), Platelet count (×10⁹/L) |
| 4 | Clinical notes | Clinical notes |

## References

- Wai CT et al. A simple noninvasive index can predict both significant fibrosis and cirrhosis in patients with chronic hepatitis C. Hepatology. 2003;38(2):518–526.
- World Health Organization (WHO). Guidelines for the prevention, diagnosis, care and treatment for people with chronic hepatitis B infection (2024).
