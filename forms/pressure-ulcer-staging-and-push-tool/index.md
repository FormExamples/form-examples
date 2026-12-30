# Pressure Ulcer Staging (NPIAP/EPUAP) & PUSH 3.0 Tool

Public-domain implementation of the NPIAP/EPUAP Pressure Injury Staging system and Pressure Ulcer Scale for Healing (PUSH Tool 3.0, Stotts et al., J Gerontol 2001) — companion to Waterlow Pressure Ulcer Risk Assessment.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `pressure-ulcer-staging-and-push-tool`
- **Summary:** International NPIAP/EPUAP pressure injury staging paired with the PUSH 3.0 wound-healing score (0–17) and Category 3/4 reportable-incident alerts.
- **PostgreSQL schema:** `pressure_ulcer_staging_and_push_tool`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums PUSH 3.0 Length×Width (0–10), Exudate (0–3), and Tissue Type (0–4) for total 0–17: **Mild/healing (0–4)**, **Moderate (5–10)**, **Severe/complex (11–17)**, plus mandatory incident/safeguarding escalation for Category 3, Category 4, Unstageable, or DTPI.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | NPIAP/EPUAP stage & PUSH 3.0 score (0–17) | NPIAP / EPUAP Category / Stage, PUSH Length × Width area score, Exudate amount (after dressing removal), Worst tissue type in wound bed |
| 4 | Clinical notes | Clinical notes |

## References

- European Pressure Ulcer Advisory Panel (EPUAP), National Pressure Injury Advisory Panel (NPIAP). Prevention and Treatment of Pressure Ulcers/Injuries: Clinical Practice Guideline (2019).
- Stotts NA et al. An instrument to measure healing in pressure ulcers: development and validation of the pressure ulcer scale for healing (PUSH). J Gerontol A Biol Sci Med Sci. 2001;56(12):M795–M799.
