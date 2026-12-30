# PHQ-9 Patient Health Questionnaire (Depression Severity)

Standalone implementation of the PHQ-9 (Kroenke, Spitzer & Williams, J Gen Intern Med 2001; developed with Pfizer grant, explicitly free to reproduce, display, and distribute without permission).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `phq-9-depression-scale`
- **Summary:** Standalone nine-item depression severity scale (0–27) with mandatory Item 9 suicidal-ideation safety alert.
- **PostgreSQL schema:** `phq_9_depression_scale`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 9 items (0–3 each, total 0–27): **Minimal (0–4)**, **Mild (5–9)**, **Moderate (10–14)**, **Moderately severe (15–19)**, **Severe (20–27)**; any Item 9 > 0 triggers a high-priority self-harm safety alert.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Over the last 2 weeks, how often have you been bothered by... | 1. Little interest or pleasure in doing things, 2. Feeling down, depressed, or hopeless, 3. Trouble falling or staying asleep, or sleeping too much, 4. Feeling tired or having little energy, 5. Poor appetite or overeating... |
| 4 | Clinical notes | Clinical notes |

## References

- Kroenke K, Spitzer RL, Williams JBW. The PHQ-9: validity of a brief depression severity measure. J Gen Intern Med. 2001;16(9):606–613.
- NICE Guideline NG222: Depression in adults: treatment and management (2022).
