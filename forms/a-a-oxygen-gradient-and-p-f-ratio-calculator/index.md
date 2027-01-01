# A-a Oxygen Gradient & PaO₂/FiO₂ (P/F) Ratio Calculator

Public-domain respiratory physiology calculator implementing the sea-level Alveolar Gas Equation (A-a O2 gradient) and Berlin ARDS PaO2/FiO2 severity stratification.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `a-a-oxygen-gradient-and-p-f-ratio-calculator`
- **Summary:** Alveolar-arterial O₂ gradient (with age-adjusted normal limit) and Berlin ARDS PaO₂/FiO₂ ratio calculator for respiratory failure and ICU ventilation.
- **PostgreSQL schema:** `a_a_oxygen_gradient_and_p_f_ratio_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes **PaO₂/FiO₂ (P/F) ratio** (`>300` normal, `201–300` mild, `101–200` moderate, `<=100` severe ARDS) and **A-a O₂ gradient** (`FiO₂×(760−47) − PaCO₂/0.8 − PaO₂`) compared against age-expected normal (`Age/4 + 4`).

A P/F ratio above 300 is reported as `normal-oxygenation` only when PaO₂ is at least 80 mmHg and PaCO₂ is 35–45 mmHg. Otherwise the band is withheld (`''`) and the reason is flagged: PaO₂ below 80 mmHg is hypoxaemia (medium; below 60 mmHg high), PaCO₂ above 45 mmHg is hypercapnia (high), PaCO₂ below 35 mmHg is hypocapnia (medium). These flags are raised in every band, and even when the assessment is incomplete.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Blood gas & inspired oxygen inputs | Age (years), Inspired oxygen FiO2 (%; room air = 21), Arterial PaO2 (mmHg), Arterial PaCO2 (mmHg) |
| 4 | Clinical notes | Clinical notes |

## References

- ARDS Definition Task Force (Ranieri VM et al.). Acute respiratory distress syndrome: the Berlin Definition. JAMA. 2012;307(23):2526–2533.
- West JB. Respiratory Physiology: The Essentials (Alveolar Gas Equation).
