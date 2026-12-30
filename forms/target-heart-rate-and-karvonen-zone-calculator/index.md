# Target Heart Rate & Karvonen Training Zone Calculator

Public-domain exercise physiology and cardiac rehabilitation calculator implementing Tanaka Max HR (JACC 2001) and the Karvonen Heart Rate Reserve method (1957).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `target-heart-rate-and-karvonen-zone-calculator`
- **Summary:** Calculates Tanaka age-predicted Max HR, Heart Rate Reserve (HRR), and Karvonen training target heart rate with beta-blocker and resting-tachycardia guardrails.
- **PostgreSQL schema:** `target_heart_rate_and_karvonen_zone_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `Max HR = 208 − 0.7 × Age`, `HRR = Max HR − Resting HR`, and `Target HR = Resting HR + HRR × (% / 100)`: **Light/rehab (<60%)**, **Moderate aerobic (60–79%)**, **Vigorous (>=80%)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Heart rate & training intensity inputs | Age (years), Resting heart rate (bpm), Target exercise intensity (% Heart Rate Reserve, 40–95%), Taking beta-blocker or rate-limiting medication? |
| 4 | Clinical notes | Clinical notes |

## References

- Tanaka H, Monahan KD, Seals DR. Age-predicted maximal heart rate revisited. J Am Coll Cardiol. 2001;37(1):153–156.
- Karvonen MJ, Kentala E, Mustala O. The effects of training on heart rate; a longitudinal study. Ann Med Exp Biol Fenn. 1957;35(3):307–315.
