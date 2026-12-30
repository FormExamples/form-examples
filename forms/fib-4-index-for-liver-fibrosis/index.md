# FIB-4 Index for Liver Fibrosis

Point-of-care calculator implementing the published FIB-4 Index (Sterling et al., Hepatology 2006; EASL/BSG/AASLD MASLD pathways) — companion to Child-Pugh and MELD scores.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `fib-4-index-for-liver-fibrosis`
- **Summary:** Non-invasive hepatic fibrosis calculator: FIB-4 = (Age × AST) / (Platelets × √ALT) with age-adjusted cutoffs (<65 vs >=65 years).
- **PostgreSQL schema:** `fib_4_index_for_liver_fibrosis`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `FIB-4 = (Age × AST) / (Platelets × sqrt(ALT))` rounded to 2 decimal places. Low-risk threshold is `< 1.30` for age < 65 years and `< 2.00` for age >= 65 years (McPherson et al., 2017). **Low risk (<1.30 / <2.00)**, **Indeterminate (1.30/2.00–2.67)**, **High risk (>2.67)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Age & laboratory inputs | Age (years), AST (U/L), ALT (U/L), Platelets (×10⁹/L) |
| 4 | Clinical notes | Clinical notes |

## References

- Sterling RK et al. Development of a simple noninvasive index to predict significant fibrosis in patients with HIV/HCV coinfection. Hepatology. 2006;43(6):1317–1325.
- McPherson S et al. Age as a confounding factor for the accurate non-invasive diagnosis of advanced NAFLD fibrosis. Am J Gastroenterol. 2017;112(5):740–751.
- EASL-EASD-EASO Clinical Practice Guidelines on the management of metabolic dysfunction-associated steatotic liver disease (MASLD), 2024.
