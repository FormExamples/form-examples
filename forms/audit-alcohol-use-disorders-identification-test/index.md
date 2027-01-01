# WHO AUDIT — Alcohol Use Disorders Identification Test

Public-domain implementation of the full 10-item WHO AUDIT (Saunders et al., Addiction 1993; Babor et al., WHO 2001) — extending the existing 3-item AUDIT-C and CAGE instruments.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `audit-alcohol-use-disorders-identification-test`
- **Summary:** Full 10-item World Health Organization alcohol screening tool (0–40) covering hazardous use, dependence symptoms, and harmful alcohol consumption.
- **PostgreSQL schema:** `audit_alcohol_use_disorders_identification_test`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums Items 1–8 (0–4) and Items 9–10 (0, 2, 4) for total 0–40: **Low risk (0–7)**, **Increasing risk / hazardous (8–15)**, **Higher risk / harmful (16–19)**, **Possible dependence (20–40)**.

WHO AUDIT manual (Babor et al. 2001, Box 6 note): the next highest level of intervention is given to a patient who scores 2 or more on items 4–6 (summed), or 4 on item 9 or item 10, so the band is one level above the total-score band (rule `R-AUD-STEPUP`; the score is unchanged). The high-priority dependence flag is raised when the total is 20 or more, items 4–6 sum to 4 or more, or any of items 4–6 is answered weekly or daily (the manual: weekly or daily dependence symptoms imply the presence or incipience of dependence).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | WHO AUDIT 10 questions (0–40) | 1. How often do you have a drink containing alcohol?, 2. How many standard drinks on a typical drinking day?, 3. How often have you had 6+ drinks on one occasion?, 4. Unable to stop drinking once started (past year)?, 5. Failed to do what was normally expected because of drinking?... |
| 4 | Clinical notes | Clinical notes |

## References

- Saunders JB et al. Development of the Alcohol Use Disorders Identification Test (AUDIT): WHO Collaborative Project on Early Detection of Persons with Harmful Alcohol Consumption. Addiction. 1993;88(6):791–804.
- Babor TF et al. AUDIT: The Alcohol Use Disorders Identification Test: Guidelines for Use in Primary Care (2nd ed.). World Health Organization, 2001.
