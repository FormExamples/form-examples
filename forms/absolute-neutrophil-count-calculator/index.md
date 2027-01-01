# Absolute Neutrophil Count (ANC) & Neutropenic Sepsis Calculator

Public-domain haematology/oncology calculator implementing `ANC = WBC × (%Segs + %Bands) / 100` with NICE Clinical Guideline CG151 neutropenic sepsis escalation.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `absolute-neutrophil-count-calculator`
- **Summary:** Computes ANC (×10⁹/L) from total WBC and neutrophil/band differential percentages with NICE CG151 < 0.5 ×10⁹/L 1-hour neutropenic sepsis alerts.
- **PostgreSQL schema:** `absolute_neutrophil_count_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `ANC (×10⁹/L) = WBC × (%Segs + %Bands) / 100`: **Normal (>=1.5)**, **Mild (1.0–1.49)**, **Moderate (above 0.5, below 1.0)**, **Severe neutropenia (<=0.5)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | FBC differential & fever status | Total white blood cell count (×10⁹/L), Segmented / mature neutrophils (%), Band / immature neutrophils (%; enter 0 if not reported), Fever (>= 38.0 °C) or clinical signs of sepsis? |
| 4 | Clinical notes | Clinical notes |

## References

- NICE Clinical Guideline CG151: Neutropenic sepsis: prevention and management in people with cancer.
- Freifeld AG et al. Clinical Practice Guideline for the Use of Antimicrobial Agents in Neutropenic Patients with Cancer (IDSA). Clin Infect Dis. 2011.
