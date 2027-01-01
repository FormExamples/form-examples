# WHO-5 Well-Being Index

Implementation of the WHO-5 Well-Being Index, © World Health Organization, licensed CC BY-NC-SA 3.0 IGO (non-commercial use with attribution) (WHO Regional Office for Europe, 1998; Topp et al., Psychother Psychosom 2015) measuring positive subjective wellbeing over the past 2 weeks.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `who-5-well-being-index`
- **Summary:** World Health Organization (CC BY-NC-SA 3.0 IGO) 5-item subjective wellbeing scale (raw 0–25, transformed 0–100%) screening for poor wellbeing and depression.
- **PostgreSQL schema:** `who_5_well_being_index`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums five positively phrased items rated 0–5 (raw 0–25) and multiplies by 4 for a **0–100% percentage score** (higher is better; complete assessment required): **Likely depression screen (<=28%)**, **Reduced wellbeing (29–50%)**, **Good wellbeing (>50%)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | WHO-5 statements (over the last 2 weeks) | 1. I have felt cheerful and in good spirits, 2. I have felt calm and relaxed, 3. I have felt active and vigorous, 4. I woke up feeling fresh and rested, 5. My daily life has been filled with things that interest me |
| 4 | Clinical notes | Clinical notes |

## References

- World Health Organization Regional Office for Europe. Wellbeing Measures in Primary Health Care / The DepCare Project. Copenhagen: WHO; 1998. (© World Health Organization; licensed CC BY-NC-SA 3.0 IGO: non-commercial use, with attribution.)
- Topp CW, Østergaard SD, Søndergaard S, Bech P. The WHO-5 Well-Being Index: A Systematic Review of the Literature. Psychother Psychosom. 2015;84(3):167–176.
