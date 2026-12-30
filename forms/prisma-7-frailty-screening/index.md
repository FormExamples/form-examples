# PRISMA-7 Frailty Screening Tool

Public-domain implementation of the PRISMA-7 Frailty Questionnaire (Raîche et al., Arch Gerontol Geriatr 2008; recommended by NICE NG56 and BGS Fit for Frailty).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `prisma-7-frailty-screening`
- **Summary:** Seven-item NICE NG56 / British Geriatrics Society primary-care and front-door frailty screen identifying patients needing Comprehensive Geriatric Assessment (score >= 3).
- **PostgreSQL schema:** `prisma_7_frailty_screening`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 7 frailty indicators (0–7; Item 6 reverse-scored for absence of close support): **Negative (0–2)**, **Positive frailty screen (3–4)**, **High frailty / urgent CGA (5–7)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | PRISMA-7 questions (0–7) | 1. Are you older than 85 years?, 2. Are you male?, 3. In general, do you have any health problems that require you to limit your activities?, 4. Do you need someone to help you on a regular basis?, 5. In general, do you have any health problems that require you to stay at home?... |
| 4 | Clinical notes | Clinical notes |

## References

- Raîche M, Hébert R, Dubois MF. PRISMA-7: a case-finding tool to identify older adults with moderate to severe disabilities. Arch Gerontol Geriatr. 2008;47(1):9–18.
- NICE Guideline NG56: Multimorbidity: clinical assessment and management (2016) & British Geriatrics Society Fit for Frailty.
