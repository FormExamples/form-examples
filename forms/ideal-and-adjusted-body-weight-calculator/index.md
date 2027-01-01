# Ideal Body Weight (Devine), Adjusted BW & ARDS Tidal Volume Calculator

Public-domain critical-care and clinical-pharmacy calculator implementing the Devine IBW/ARDSNet PBW equation (1974 / ARDSNet NEJM 2000) and Adjusted Body Weight.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `ideal-and-adjusted-body-weight-calculator`
- **Summary:** Calculates Devine Ideal/Predicted Body Weight (PBW), Adjusted Body Weight for obesity dosing, and 6 mL/kg PBW lung-protective ventilator tidal volume.
- **PostgreSQL schema:** `ideal_and_adjusted_body_weight_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `IBW/PBW = (50.0 male / 45.5 female) + 2.3 × (Height_in − 60)`, `AdjBW = IBW + 0.4 × (Actual − IBW)`, and `ARDS Vt = 6 mL/kg PBW`. Below IBW: dose on actual weight. At least 20% above IBW: dose on adjusted weight. A height below 152.4 cm is flagged as an extrapolation.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Height, actual weight & sex | Measured height (cm), Actual body weight (kg), Biological sex |
| 4 | Clinical notes | Clinical notes |

## References

- Devine BJ. Gentamicin therapy. Drug Intell Clin Pharm. 1974;8:650–655.
- Acute Respiratory Distress Syndrome Network. Ventilation with Lower Tidal Volumes as Compared with Traditional Tidal Volumes for Acute Lung Injury and ARDS. N Engl J Med. 2000;342(18):1301–1308.
