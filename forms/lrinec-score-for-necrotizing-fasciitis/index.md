# LRINEC Score for Necrotizing Fasciitis

Public-domain implementation of the LRINEC Score (Wong et al., Crit Care Med 2004) with mandatory safety guard emphasizing that clinical suspicion overrides a low LRINEC score.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `lrinec-score-for-necrotizing-fasciitis`
- **Summary:** Six-parameter Laboratory Risk Indicator for Necrotizing Fasciitis (0–13) with explicit clinical-override red-flag guardrail.
- **PostgreSQL schema:** `lrinec_score_for_necrotizing_fasciitis`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 6 laboratory parameters (0–13): **Low LRINEC — does not exclude (0–5)**, **Intermediate (6–7)**, **High risk (>=8)**. Clinical red flags trigger immediate high-priority override alert regardless of score.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | LRINEC laboratory & clinical indicators | C-Reactive Protein (CRP), Total WBC (×10⁹/L), Haemoglobin (g/dL), Serum Sodium (mmol/L), Serum Creatinine... |
| 4 | Clinical notes | Clinical notes |

## References

- Wong CH et al. The LRINEC (Laboratory Risk Indicator for Necrotizing Fasciitis) score: a tool for distinguishing necrotizing fasciitis from other soft tissue infections. Crit Care Med. 2004;32(7):1535–1541.
- Fernando SM et al. Necrotizing Soft Tissue Infection: Diagnostic Accuracy of Physical Examination, Imaging, and LRINEC Score. Ann Surg. 2019;269(1):58–65.
