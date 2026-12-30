# Clinical Dehydration Scale (CDS) for Children

Public-domain implementation of the Clinical Dehydration Scale (Friedman et al., J Pediatr 2004; Goldman et al., Pediatrics 2008) guiding paediatric oral vs intravenous rehydration.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `clinical-dehydration-scale-for-children`
- **Summary:** Validated four-item paediatric gastroenteritis dehydration scale (0–8) classifying No (0), Some (1–4), and Moderate-to-Severe (5–8) dehydration.
- **PostgreSQL schema:** `clinical_dehydration_scale_for_children`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 4 clinical exam signs (0–2 each, total 0–8): **No dehydration (0)**, **Some dehydration (1–4)**, **Moderate-to-severe dehydration (5–8)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Clinical Dehydration Scale (0–8) | General appearance, Eyes, Mucous membranes (tongue), Tears |
| 4 | Clinical notes | Clinical notes |

## References

- Friedman JN, Goldman RD, Srivastava R, Parkin PC. Development of a clinical dehydration scale for use in children between 1 and 36 months of age. J Pediatr. 2004;145(2):201–207.
- Goldman RD, Friedman JN, Parkin PC. Validation of the clinical dehydration scale for children with acute gastroenteritis. Pediatrics. 2008;122(3):545–549.
