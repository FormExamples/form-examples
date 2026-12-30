# Geriatric Depression Scale — Short Form (GDS-15)

Public-domain implementation of the 15-item Geriatric Depression Scale (Yesavage & Sheikh, Clin Gerontol 1986) — pairing with Barthel Index, Lawton IADL, 4AT, and Gerontology Assessment.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `geriatric-depression-scale-15`
- **Summary:** Public-domain 15-item yes/no older-adult depression screen with automatic reverse-scoring on Items 1, 5, 7, 11, and 13.
- **PostgreSQL schema:** `geriatric_depression_scale_15`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Scores 15 yes/no items (Items 1, 5, 7, 11, 13 score +1 for **No**; remaining 10 items score +1 for **Yes**; total 0–15): **Normal (0–4)**, **Mild (5–8)**, **Moderate (9–11)**, **Severe (12–15)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | GDS-15 questionnaire (past week) | 1. Are you basically satisfied with your life?, 2. Have you dropped many of your activities and interests?, 3. Do you feel that your life is empty?, 4. Do you often get bored?, 5. Are you in good spirits most of the time?... |
| 4 | Clinical notes | Clinical notes |

## References

- Sheikh JI, Yesavage JA. Geriatric Depression Scale (GDS): recent evidence and development of a shorter version. Clin Gerontol. 1986;5(1-2):165–173.
- Yesavage JA et al. Development and validation of a geriatric depression screening scale: a preliminary report. J Psychiatr Res. 1982;17(1):37–49.
