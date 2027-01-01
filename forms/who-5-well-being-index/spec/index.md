# WHO-5 Well-Being Index — Living Domain Specification

## 1. Purpose

Implementation of the WHO-5 Well-Being Index, © World Health Organization, licensed CC BY-NC-SA 3.0 IGO (non-commercial use with attribution) (WHO Regional Office for Europe, 1998; Topp et al., Psychother Psychosom 2015) measuring positive subjective wellbeing over the past 2 weeks.

## 2. Data Model

Stored in PostgreSQL schema `who_5_well_being_index` with relational tables `patient`, `clinician`, `who5_wellbeing_index`, `who5_wellbeing_index_grade`, `who5_wellbeing_index_grade_rule`, and `who5_wellbeing_index_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums five positively phrased items rated 0–5 (raw 0–25) and multiplies by 4 for a **0–100% percentage score** (higher is better; complete assessment required): **Likely depression screen (<=28%)**, **Reduced wellbeing (29–50%)**, **Good wellbeing (>50%)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `depression-screening-positive`, `reduced-wellbeing`, `incomplete-assessment`, `other`.

## 5. References

- World Health Organization Regional Office for Europe. Wellbeing Measures in Primary Health Care / The DepCare Project. Copenhagen: WHO; 1998. (© World Health Organization; licensed CC BY-NC-SA 3.0 IGO: non-commercial use, with attribution.)
- Topp CW, Østergaard SD, Søndergaard S, Bech P. The WHO-5 Well-Being Index: A Systematic Review of the Literature. Psychother Psychosom. 2015;84(3):167–176.
