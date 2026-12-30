# Ganzoni Formula IV Iron Deficit Calculator

Public-domain haematology dosing calculator implementing the Ganzoni Equation (Ganzoni, Schweiz Med Wochenschr 1970) with ferric carboxymaltose / derisomaltose single-dose safety guards.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `ganzoni-iron-deficit-calculator`
- **Summary:** Calculates total elemental iron replacement (mg) for iron-deficiency anaemia using Weight × (Target Hb − Actual Hb) × 2.4 + Iron Stores with single-infusion cap alerts.
- **PostgreSQL schema:** `ganzoni_iron_deficit_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `Total Iron Deficit (mg) = Weight_kg × (Target_Hb − Actual_Hb) × 2.4 + Stores` (500 mg if >=35 kg, else 15 mg/kg): **Stores repletion only (<=500 mg)**, **Single IV infusion (501–1,000 mg)**, **Split multi-dose IV iron (>1,000 mg)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Weight & haemoglobin inputs | Body weight (kg), Target haemoglobin (g/dL; typically 13–15), Actual haemoglobin (g/dL) |
| 4 | Clinical notes | Clinical notes |

## References

- Ganzoni AM. Intravenous iron-dextran: therapeutic and experimental possibilities. Schweiz Med Wochenschr. 1970;100(7):301–303.
- British Society of Gastroenterology (BSG) Guidelines for the management of iron deficiency anaemia in adults. Gut. 2021.
