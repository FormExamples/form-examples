# Barthel Index for Activities of Daily Living

Public-domain implementation of the original 10-item Barthel Index (Mahoney & Barthel, Md State Med J 1965) scored 0–100 in 5-point increments across feeding, bathing, grooming, dressing, bowels, bladder, toilet use, transfers, mobility, and stairs.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `barthel-index-for-activities-of-daily-living`
- **Summary:** Ten-domain functional independence scale (0–100) measuring personal Activities of Daily Living for rehabilitation, geriatrics, and discharge planning.
- **PostgreSQL schema:** `barthel_index_for_activities_of_daily_living`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 10 ADL items (0–100, higher is more independent; requires complete assessment for banding): **Total dependency (0–20)**, **Severe dependency (21–60)**, **Moderate dependency (61–90)**, **Slight dependency / Independent (91–100)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Barthel 10 ADL domains (0–100) | Feeding, Bathing, Grooming, Dressing, Bowel control... |
| 4 | Clinical notes | Clinical notes |

## References

- Mahoney FI, Barthel DW. Functional Evaluation: The Barthel Index. Md State Med J. 1965;14:61–65.
- Shah S, Vanclay F, Cooper B. Improving the sensitivity of the Barthel Index for stroke rehabilitation. J Clin Epidemiol. 1989;42(8):703–709.
