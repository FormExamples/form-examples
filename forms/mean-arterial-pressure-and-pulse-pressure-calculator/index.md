# Mean Arterial Pressure (MAP), Pulse Pressure & Shock Index Calculator

Public-domain emergency and critical-care haemodynamic calculator implementing MAP = (SBP + 2×DBP)/3, Pulse Pressure = SBP − DBP, and Shock Index = HR / SBP.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `mean-arterial-pressure-and-pulse-pressure-calculator`
- **Summary:** Instant haemodynamic perfusion calculator computing MAP, Pulse Pressure, and Shock Index (HR / SBP) with < 65 mmHg and >= 0.90 occult-shock alerts.
- **PostgreSQL schema:** `mean_arterial_pressure_and_pulse_pressure_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes **MAP (mmHg)**, **Pulse Pressure (mmHg)**, and **Shock Index (HR / SBP)**: **Normal perfusion** (MAP 65–110 & SI < 0.90), **Hypertensive elevation** (MAP > 110), **Haemodynamic instability / shock** (MAP < 65 or SI >= 0.90).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Blood pressure & heart rate | Systolic blood pressure (mmHg), Diastolic blood pressure (mmHg), Heart rate (bpm) |
| 4 | Clinical notes | Clinical notes |

## References

- Evans L et al. Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2021. Intensive Care Med. 2021;47(11):1181–1247.
- Rady MY et al. A comparison of the shock index and conventional vital signs to identify acute, critical illness in the emergency department. Ann Emerg Med. 1994;24(4):685–690.
