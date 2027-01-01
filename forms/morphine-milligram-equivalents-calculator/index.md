# Morphine Milligram Equivalents (MME/day) Calculator

Public-domain opioid stewardship calculator implementing CDC 2022 Clinical Practice Guideline MME conversion factors (for risk stratification only — never for direct opioid rotation without incomplete cross-tolerance reduction).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `morphine-milligram-equivalents-calculator`
- **Summary:** Calculates daily oral Morphine Milligram Equivalents (CDC 2022 / Faculty of Pain Medicine) with >= 50 MME naloxone, >= 90 MME high-risk, and benzodiazepine alerts.
- **PostgreSQL schema:** `morphine_milligram_equivalents_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Converts 24-hour opioid dose to oral MME/day: **Lower burden (<50 MME/day)**, **Elevated risk (50–89 MME/day — naloxone review)**, **High overdose risk (>=90 MME/day)**.

Conversion factors (CDC 2022, conversion-factor table): morphine 1.0, oxycodone 1.5, hydromorphone 5.0, tramadol 0.2, codeine 0.15, transdermal fentanyl (mcg/hr) 2.4.

Thresholds are compared with the unrounded MME/day; rounding (one decimal place) is for display only and never shows a value on the other side of a threshold. When a benzodiazepine or other CNS depressant is co-prescribed, the high-priority flag is raised even if other items are missing, and no lower-burden band is given (the band is withheld).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Opioid regimen & co-prescribing | Opioid agent, Total 24-hour dose (mg/day, or mcg/hr for fentanyl patch), Concurrent benzodiazepine or Z-drug co-prescribed? |
| 4 | Clinical notes | Clinical notes |

## References

- Dowell D et al. CDC Clinical Practice Guideline for Prescribing Opioids for Pain — United States, 2022. MMWR Recomm Rep. 2022;71(3):1–95.
- Faculty of Pain Medicine (UK) Opioids Aware: Dose equivalents and changing opioids.
