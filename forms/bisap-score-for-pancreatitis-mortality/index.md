# BISAP Score for Acute Pancreatitis Mortality

Bedside implementation of the published BISAP Score (Wu et al., Gut 2008) stratifying early in-hospital mortality risk and severe acute pancreatitis within the first 24 hours of admission.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `bisap-score-for-pancreatitis-mortality`
- **Summary:** Bedside Index for Severity in Acute Pancreatitis (0–5) within first 24 hours: BUN, Impaired mental status, SIRS, Age >60, Pleural effusion.
- **PostgreSQL schema:** `bisap_score_for_pancreatitis_mortality`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Awards +1 point for each of five criteria (total 0–5): BUN >25 mg/dL (urea >8.9 mmol/L), Impaired mental status, SIRS >=2, Age >60, Pleural effusion. **Low (0–1, complete only)**: <1% mortality. **Moderate (2)**: ~2% mortality. **High (3–5)**: 5–22%+ mortality.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | BISAP criteria (within first 24h) | B — Blood urea nitrogen > 25 mg/dL (serum urea > 8.9 mmol/L)?, I — Impaired mental status (GCS < 15, disorientation, lethargy, or coma)?, S — SIRS >= 2 criteria (Temp <36/>38 C, HR >90, RR >20/PaCO2 <32, WBC <4/>12)?, A — Age > 60 years?, P — Pleural effusion present on imaging? |
| 4 | Clinical notes | Clinical notes |

## References

- Wu BU et al. The early prediction of mortality in acute pancreatitis: a large population-based study. Gut. 2008;57(12):1698–1703.
- NICE Guideline NG104: Pancreatitis.
