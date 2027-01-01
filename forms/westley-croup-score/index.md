# Westley Croup Severity Score

Public-domain implementation of the Westley Croup Score (Westley et al., Am J Dis Child 1978) — pairing with Paediatric Early Warning Score (PEWS) and FLACC.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `westley-croup-score`
- **Summary:** Five-item paediatric laryngotracheobronchitis (croup) severity score (0–17) guiding oral dexamethasone, nebulized adrenaline, and airway escalation.
- **PostgreSQL schema:** `westley_croup_score`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 5 clinical parameters (0–17): **Mild (0–2)**, **Moderate (3–5)**, **Severe (6–11)**, **Impending respiratory failure (12–17)**. Altered consciousness or cyanosis gives impending respiratory failure whatever the total.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Westley Croup 5 domains (0–17) | Inspiratory stridor, Chest wall retractions, Air entry, Cyanosis, Level of consciousness |
| 4 | Clinical notes | Clinical notes |

## References

- Westley CR, Cotton EK, Brooks JG. Nebulized racemic epinephrine by IPPB for the treatment of croup: a double-blind study. Am J Dis Child. 1978;132(5):484–487.
- NICE Clinical Knowledge Summaries (CKS): Croup.
