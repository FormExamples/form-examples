# MASCC Risk Index for Febrile Neutropenia

Public-domain oncology risk index (Klastersky et al., J Clin Oncol 2000; ASCO/IDSA/ESMO/NICE CG151) — higher score is lower risk (max 26).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `mascc-febrile-neutropenia-risk-index`
- **Summary:** Multinational Association for Supportive Care in Cancer 26-point risk index stratifying low-risk (>=21) vs high-risk (<21) febrile neutropenia.
- **PostgreSQL schema:** `mascc_febrile_neutropenia_risk_index`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 7 weighted clinical criteria (0–26; higher is lower risk and requires complete scoring): **Low risk / outpatient eligible (>=21)**, **High risk / inpatient IV (15–20)**, **Very high risk / critical care (<15)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | MASCC 7 criteria (0–26; higher = lower risk) | Burden of febrile neutropenia symptoms, No hypotension (SBP > 90 mmHg), No COPD, Solid tumour OR haematologic malignancy with no prior fungal infection, No dehydration requiring IV fluids... |
| 4 | Clinical notes | Clinical notes |

## References

- Klastersky J et al. The Multinational Association for Supportive Care in Cancer risk index: a multinational scoring system for identifying low-risk febrile neutropenic cancer patients. J Clin Oncol. 2000;18(16):3038–3051.
- Taplitz RA et al. Outpatient Management of Fever and Neutropenia in Adults Treated for Malignancy: ASCO and IDSA Clinical Practice Guideline Update. J Clin Oncol. 2018.
