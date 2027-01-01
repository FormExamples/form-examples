# Target Heart Rate & Karvonen Training Zone Calculator

Public-domain exercise physiology and cardiac rehabilitation calculator implementing Tanaka Max HR (JACC 2001) and the Karvonen Heart Rate Reserve method (1957).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `target-heart-rate-and-karvonen-zone-calculator`
- **Summary:** Calculates Tanaka age-predicted Max HR, Heart Rate Reserve (HRR), and Karvonen training target heart rate with beta-blocker and resting-tachycardia guardrails.
- **PostgreSQL schema:** `target_heart_rate_and_karvonen_zone_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `Max HR = 208 − 0.7 × Age`, `HRR = Max HR − Resting HR`, and `Target HR = Resting HR + HRR × (% / 100)`: **Light/rehab (<40%)**, **Moderate aerobic (40–59%)**, **Vigorous (>=60%, near-maximal from 90%)**, following the ACSM %HRR intensity classes (Garber et al. 2011). The intensity input accepts 30–95%. When the resting heart rate is at or above the predicted maximum (or intensity is above 100%), no target or band is given and a high-priority flag is raised.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Heart rate & training intensity inputs | Age (years), Resting heart rate (bpm), Target exercise intensity (% Heart Rate Reserve, 30–95%), Taking beta-blocker or rate-limiting medication? |
| 4 | Clinical notes | Clinical notes |

## References

- Garber CE et al. Quantity and quality of exercise for developing and maintaining fitness in apparently healthy adults. Med Sci Sports Exerc. 2011;43(7):1334–1359.
- Tanaka H, Monahan KD, Seals DR. Age-predicted maximal heart rate revisited. J Am Coll Cardiol. 2001;37(1):153–156.
- Karvonen MJ, Kentala E, Mustala O. The effects of training on heart rate; a longitudinal study. Ann Med Exp Biol Fenn. 1957;35(3):307–315.
