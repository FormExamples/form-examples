# Clinical Opiate Withdrawal Scale (COWS)

Public-domain implementation of the Clinical Opiate Withdrawal Scale (COWS; Wesson & Ling, J Psychoactive Drugs 2003) quantifying resting pulse, sweating, restlessness, pupil size, aches, rhinorrhoea, GI upset, tremor, yawning, anxiety, and piloerection.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `clinical-opiate-withdrawal-scale`
- **Summary:** Eleven-item clinician-administered opioid withdrawal scale (0–48) grading severity and guiding buprenorphine/methadone induction.
- **PostgreSQL schema:** `clinical_opiate_withdrawal_scale`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 11 clinician-observed items (total 0–48): **No active withdrawal (0–4, complete only)**, **Mild (5–12)**, **Moderate (13–24)**, **Moderately severe (25–36)**, **Severe (>36)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | COWS 11-item assessment | Resting pulse rate, Sweating (past 30 min), Restlessness, Pupil size, Bone or joint aches... |
| 4 | Clinical notes | Clinical notes |

## References

- Wesson DR, Ling W. The Clinical Opiate Withdrawal Scale (COWS). J Psychoactive Drugs. 2003;35(2):253–259.
- NICE Clinical Guideline CG52: Drug misuse in over 16s: opioid detoxification.
