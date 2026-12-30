# GAD-7 Generalized Anxiety Disorder Scale

Standalone implementation of the GAD-7 (Spitzer, Kroenke, Williams & Löwe, Arch Intern Med 2006; developed with Pfizer grant, explicitly free to reproduce without permission).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `gad-7-anxiety-scale`
- **Summary:** Standalone seven-item anxiety severity measure (0–21) for primary care, talking therapies, and longitudinal outcome tracking.
- **PostgreSQL schema:** `gad_7_anxiety_scale`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 7 items (0–3 each, total 0–21): **Minimal (0–4)**, **Mild (5–9)**, **Moderate (10–14)**, **Severe (15–21)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Over the last 2 weeks, how often have you been bothered by... | 1. Feeling nervous, anxious, or on edge, 2. Not being able to stop or control worrying, 3. Worrying too much about different things, 4. Trouble relaxing, 5. Being so restless that it is hard to sit still... |
| 4 | Clinical notes | Clinical notes |

## References

- Spitzer RL, Kroenke K, Williams JBW, Löwe B. A brief measure for assessing generalized anxiety disorder: the GAD-7. Arch Intern Med. 2006;166(10):1092–1097.
- NICE Guideline CG113: Generalized anxiety disorder and panic disorder in adults (2011 / updated 2020).
