# UKELD — UK Model for End-Stage Liver Disease Calculator

Public-domain hepatology calculator implementing the official NHSBT UKELD Equation (Barber et al., Transplantation 2011) — UK counterpart to US MELD/MELD-Na.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `ukeld-liver-transplant-score-calculator`
- **Summary:** NHS Blood and Transplant (NHSBT) UK liver-transplant listing score using INR, creatinine, bilirubin, and sodium (listing threshold >= 49).
- **PostgreSQL schema:** `ukeld_liver_transplant_score_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `UKELD = 5.395×ln(INR) + 1.485×ln(Cr_µmol) + 3.13×ln(Bili_µmol) − 81.565×ln(Na) + 435` (Barber et al. 2011): **Below listing (<49)**, **Meets NHSBT listing threshold (49–59)**, **High mortality / urgent (>=60)**.

Thresholds are compared with the unrounded value. The score is shown as a whole number that never crosses a threshold (for example 48.6 is shown as 48, below listing).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | UKELD SI laboratory inputs | INR, Serum creatinine (µmol/L), Serum bilirubin (µmol/L), Serum sodium (mmol/L) |
| 4 | Clinical notes | Clinical notes |

## References

- Barber K et al. Elective liver transplant list mortality: development of a United Kingdom end-stage liver disease score. Transplantation. 2011;92(4):469–476.
- NHS Blood and Transplant (NHSBT) Policy POL195: Liver Transplantation: Selection Criteria and Recipient Registration.
