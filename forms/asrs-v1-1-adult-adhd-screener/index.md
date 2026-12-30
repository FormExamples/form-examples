# WHO Adult ADHD Self-Report Scale (ASRS v1.1)

Public-domain implementation of the WHO Adult ADHD Self-Report Scale v1.1 (Kessler et al., Psychol Med 2005) applying the exact Part A shaded-box cutoffs (Q1–Q3 >= Sometimes; Q4–Q6 >= Often).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `asrs-v1-1-adult-adhd-screener`
- **Summary:** World Health Organization 6-item Part A shaded-threshold adult ADHD screener plus Part B symptom burden summary.
- **PostgreSQL schema:** `asrs_v1_1_adult_adhd_screener`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Applies exact WHO Part A shaded thresholds (Q1–Q3: Sometimes/Often/Very Often = +1; Q4–Q6: Often/Very Often = +1; total 0–6): **Unlikely (0–1)**, **Borderline (2–3)**, **Highly consistent with adult ADHD (4–6)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | WHO ASRS v1.1 Part A & Part B summary | Part A Q1 — Trouble wrapping up final details of a project once challenging parts are done, Part A Q2 — Difficulty getting things in order for tasks requiring organization, Part A Q3 — Problems remembering appointments or obligations, Part A Q4 — Avoid or delay starting tasks that require a lot of thought, Part A Q5 — Fidget or squirm with hands or feet when sitting for a long time... |
| 4 | Clinical notes | Clinical notes |

## References

- Kessler RC et al. The World Health Organization Adult ADHD Self-Report Scale (ASRS): a short screening scale for use in the general population. Psychol Med. 2005;35(2):245–256.
- NICE Guideline NG87: Attention deficit hyperactivity disorder: diagnosis and management (2018 / updated 2019).
