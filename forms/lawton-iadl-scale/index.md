# Lawton-Brody Instrumental Activities of Daily Living (IADL) Scale

Published Lawton-Brody Instrumental Activities of Daily Living Scale (Lawton & Brody, Gerontologist 1969) assessing complex everyday skills needed for independent community living — companion to the Barthel Index.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `lawton-iadl-scale`
- **Summary:** Eight-domain community independence scale (0–8) assessing telephone, shopping, cooking, housekeeping, laundry, transport, medications, and finances.
- **PostgreSQL schema:** `lawton_iadl_scale`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Awards 1 point per independent domain across 8 instrumental ADLs (total 0–8, higher is more independent; requires complete assessment): **Low function / dependent (0–3)**, **Moderate impairment (4–6)**, **High function / independent (7–8)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Lawton 8 IADL domains | 1. Ability to use telephone, 2. Shopping, 3. Food preparation, 4. Housekeeping, 5. Laundry... |
| 4 | Clinical notes | Clinical notes |

## References

- Lawton MP, Brody EM. Assessment of older people: self-maintaining and instrumental activities of daily living. Gerontologist. 1969;9(3):179–186.
