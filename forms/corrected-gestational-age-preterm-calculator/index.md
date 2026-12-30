# Preterm Infant Corrected Gestational Age Calculator

Public-domain paediatric developmental calculator aligned with RCPCH UK-WHO preterm growth guidance and AAP / UK Green Book immunization rules.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `corrected-gestational-age-preterm-calculator`
- **Summary:** Adjusts chronological infant age for prematurity (<37 weeks) for growth charts and developmental milestones while enforcing chronological immunization scheduling.
- **PostgreSQL schema:** `corrected_gestational_age_preterm_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `Corrected Age (weeks) = max(0, Chronological_Weeks − (40 − GA_at_Birth))` for infants born `< 37 weeks` (no adjustment at `>= 37 weeks`).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Chronological age & birth gestation | Chronological age since birth (weeks), Gestational age at birth (completed weeks) |
| 4 | Clinical notes | Clinical notes |

## References

- RCPCH UK-WHO Growth Charts (0–4 years): Gestational age correction for preterm infants (<32w to 2 years; 32–36w to 1 year).
- UKHSA Green Book / CDC ACIP General Best Practice Guidelines: Vaccination of Preterm Infants (chronological age).
