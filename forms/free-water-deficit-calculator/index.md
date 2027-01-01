# Free Water Deficit Calculator in Hypernatraemia

Public-domain inpatient electrolyte calculator implementing the standard Total Body Water free-water deficit equation (Adrogué & Madias, NEJM 2000).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `free-water-deficit-calculator`
- **Summary:** Estimates total free-water replacement volume (litres) in hypernatraemia using age- and sex-adjusted total body water with <= 8–10 mmol/L/24h cerebral-oedema guardrails.
- **PostgreSQL schema:** `free_water_deficit_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `Free Water Deficit (L) = (Weight × TBW_Factor) × ((Na / 140) − 1)`: **No deficit (Na <=145)**, **Mild–moderate hypernatraemia (146–154)**, **Severe hypernatraemia (>=155)**. Below 135 mmol/L the calculator does not apply: no deficit or band is given and a hyponatraemia flag is raised (high below 125 mmol/L, otherwise medium).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Hypernatraemia & TBW parameters | Body weight (kg), Current serum sodium (mmol/L), Total Body Water (TBW) demographic group |
| 4 | Clinical notes | Clinical notes |

## References

- Adrogué HJ, Madias NE. Hypernatremia. N Engl J Med. 2000;342(20):1493–1499.
- Sterns RH. Disorders of Plasma Sodium — Causes, Consequences, and Correction. N Engl J Med. 2015;372(1):55–65.
