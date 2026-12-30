# QTc Interval Calculator (Fridericia & Bazett)

Open mathematical ECG safety calculator implementing Fridericia (QT / RR^(1/3)) and Bazett (QT / RR^(1/2)) rate-correction formulas per AHA/ACCF/HRS and FDA cardiac safety guidance.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `qtc-interval-calculator`
- **Summary:** Rate-corrected QT interval calculator (Fridericia primary, Bazett reported) with sex-specific prolongation and torsades de pointes (>=500 ms) safety alerts.
- **PostgreSQL schema:** `qtc_interval_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes primary **Fridericia QTc (ms)** (`QT / cbrt(60 / HR)`) and reports Bazett QTc (`QT / sqrt(60 / HR)`): **Normal** (<450 ms male / <460 ms female), **Prolonged** (450/460–499 ms), **Critical TdP risk** (>=500 ms).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | ECG QT & rate inputs | Measured QT interval (ms), Heart rate (bpm), Patient sex (sex-specific upper limit), Currently taking QT-prolonging medication(s)? |
| 4 | Clinical notes | Clinical notes |

## References

- Rautaharju PM et al. AHA/ACCF/HRS Recommendations for the Standardization and Interpretation of the Electrocardiogram: Part IV: The ST Segment, T and U Waves, and the QT Interval. Circulation. 2009;119(10):e241–e250.
- Vandenberk B et al. Which QT Correction Formulae to Use for QT Monitoring? J Am Heart Assoc. 2016;5(6):e003264.
