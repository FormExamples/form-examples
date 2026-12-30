# Charlson Comorbidity Index (Age-Adjusted CCI)

Public-domain implementation of the Age-Adjusted Charlson Comorbidity Index (Charlson et al., J Chronic Dis 1987 & J Clin Epidemiol 1994) using mutually exclusive severity tiers to prevent double-counting.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `charlson-comorbidity-index`
- **Summary:** Age-adjusted weighted chronic comorbidity index estimating 10-year survival for surgical, oncology, geriatric, and inpatient risk stratification.
- **PostgreSQL schema:** `charlson_comorbidity_index`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums age points (0–4) and weighted chronic conditions (1, 2, 3, or 6 points each): **No comorbidity (0)**, **Mild (1–2)**, **Moderate–high (3–4)**, **Very high (>=5, estimated 10-year survival <=21%)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Age & comorbidity tiers | Age band, MI, CHF, or peripheral vascular disease (count), CVA/TIA, dementia, COPD, CTD, or peptic ulcer (count), Diabetes mellitus, Liver disease... |
| 4 | Clinical notes | Clinical notes |

## References

- Charlson ME, Pompei P, Ales KL, MacKenzie CR. A new method of classifying prognostic comorbidity in longitudinal studies: development and validation. J Chronic Dis. 1987;40(5):373–383.
- Charlson M, Szatrowski TP, Peterson J, Gold J. Validation of a combined comorbidity index. J Clin Epidemiol. 1994;47(11):1245–1251.
