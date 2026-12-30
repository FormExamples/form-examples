# FeverPAIN Score for Acute Sore Throat

Public-domain implementation of the FeverPAIN clinical score (Little et al., BMJ 2013; NICE Guideline NG84 / NHS Pharmacy First) — UK counterpart to Centor Score.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `feverpain-score-for-acute-sore-throat`
- **Summary:** Five-point NICE NG84 antimicrobial-stewardship prediction rule for streptococcal pharyngitis in primary care and community pharmacy.
- **PostgreSQL schema:** `feverpain_score_for_acute_sore_throat`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 5 binary items (0–5): **Low likelihood (0–1, no antibiotic)**, **Intermediate (2–3, back-up antibiotic)**, **High likelihood (4–5, immediate or back-up antibiotic)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | FeverPAIN 5 criteria (0–5) | F — Fever during previous 24 hours, P — Purulence (pus on tonsils), A — Attend rapidly (within 3 days of symptom onset), I — Severely Inflamed tonsils, N — No cough or coryza (absence of viral URTI symptoms) |
| 4 | Clinical notes | Clinical notes |

## References

- Little P et al. Clinical score and rapid antigen detection test to guide antibiotic use for sore throats: randomised controlled trial of PRISM. BMJ. 2013;347:f6867.
- NICE Guideline NG84: Sore throat (acute): antimicrobial prescribing (2018).
