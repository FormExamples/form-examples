# Adverse Drug Reaction (ADR) Report & Naranjo Scale

Structured adverse drug reaction reporting form pairing ICH E2A seriousness classification with the published Naranjo Adverse Drug Reaction Probability Scale (Naranjo et al., Clin Pharmacol Ther 1981).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `adverse-drug-reaction-report`
- **Summary:** Pharmacovigilance report (MHRA Yellow Card / FDA MedWatch style) with published 10-item Naranjo ADR Probability Scale (−4 to +13).
- **PostgreSQL schema:** `adverse_drug_reaction_report`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Scores the 10-item Naranjo ADR Probability Scale (range −4 to +13; complete assessment required): **Doubtful (<=0)**, **Possible (1–4)**, **Probable (5–8)**, **Definite (>=9)**.

A serious reaction (hospitalization, life-threatening, fatal, disability or
congenital anomaly) raises a high-priority flag with advice to submit a Yellow
Card report, whatever the Naranjo score.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier, Suspected drug / vaccine, ICH E2A seriousness criterion |
| 3 | Naranjo ADR Probability Scale (10 items) | 1. Are there previous conclusive reports on this reaction?, 2. Did the adverse event appear after the suspected drug was given?, 3. Did the reaction improve when the drug was discontinued or antagonist given?, 4. Did the reaction reappear when the drug was readministered?, 5. Are there alternative causes that could have caused the reaction?... |
| 4 | Clinical notes | Clinical notes |

## References

- Naranjo CA et al. A method for estimating the probability of adverse drug reactions. Clin Pharmacol Ther. 1981;30(2):239–245.
- MHRA Yellow Card Scheme & FDA MedWatch Pharmacovigilance Reporting Guidance.
