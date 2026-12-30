# Morse Fall Scale (Inpatient Fall Risk)

Public-domain implementation of the Morse Fall Scale (Morse, Morse & Tylko, Can J Aging 1989; AHRQ Preventing Falls in Hospitals Toolkit) — companion to Fall Risk Assessment.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `morse-fall-scale`
- **Summary:** Six-item weighted inpatient fall-risk score (0–125) stratifying Low (0–24), Moderate (25–44), and High (>=45) hospital fall risk.
- **PostgreSQL schema:** `morse_fall_scale`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 6 weighted nursing indicators (0–125): **Low risk (0–24)**, **Moderate risk (25–44)**, **High risk (>=45)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Morse Fall Scale 6 domains (0–125) | 1. History of falling (immediate or past 3 months), 2. Secondary diagnosis (>= 2 diagnoses), 3. Ambulatory aid, 4. IV therapy / heparin lock, 5. Gait... |
| 4 | Clinical notes | Clinical notes |

## References

- Morse JM, Morse RM, Tylko SJ. Development of a scale to identify the fall-prone patient. Can J Aging. 1989;8(4):366–377.
- AHRQ Preventing Falls in Hospitals: A Toolkit for Improving Quality of Care.
