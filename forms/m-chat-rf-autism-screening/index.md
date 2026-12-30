# M-CHAT-R/F Toddler Autism Screening

Implementation of the published M-CHAT-R/F two-stage toddler developmental screening questionnaire (Robins et al., Pediatrics 2014) for children aged 16 to 30 months — paediatric counterpart to the adult AQ-10 autism assessment.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `m-chat-rf-autism-screening`
- **Summary:** Modified Checklist for Autism in Toddlers, Revised (16–30 months): 20 parent-report items with reverse-scoring on items 2, 5, and 12.
- **PostgreSQL schema:** `m_chat_rf_autism_screening`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Scores 20 yes/no parent-report items (items 2, 5, and 12 are reverse-scored where `yes` = +1; all other 17 items score `no` = +1; total 0–20): **Low risk (0–2, complete only)**, **Medium risk (3–7, Follow-Up interview)**, **High risk (8–20, immediate referral)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | M-CHAT-R items 1–10 | 1. Follows when you point at something across the room, 2. Ever wondered if child might be deaf (reverse-scored), 3. Plays pretend or make-believe, 4. Likes climbing on things, 5. Makes unusual finger movements near eyes (reverse-scored)... |
| 4 | M-CHAT-R items 11–20 | 11. Smiles back when you smile at them, 12. Gets upset by everyday noises (reverse-scored), 13. Walks independently, 14. Looks you in the eye when talking/playing/dressing, 15. Tries to copy what you do... |
| 5 | Clinical notes | Clinical notes |

## References

- Robins DL et al. Validation of the Modified Checklist for Autism in Toddlers, Revised With Follow-up (M-CHAT-R/F). Pediatrics. 2014;133(1):37–45. (Free for clinical, research, and educational use with attribution: © 2009 Diana Robins, Deborah Fein, & Marianne Barton.)
