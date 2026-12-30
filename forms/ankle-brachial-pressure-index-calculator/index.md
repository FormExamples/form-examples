# Ankle-Brachial Pressure Index (ABPI / ABI) Calculator

Public-domain vascular calculator aligned with NICE CG147 and AHA/ACC Lower Extremity PAD Guidelines — flagging both critical limb ischaemia (<0.50) and non-compressible calcified vessels (>1.30).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `ankle-brachial-pressure-index-calculator`
- **Summary:** Handheld Doppler peripheral arterial disease (PAD) and compression-safety calculator dividing highest ankle systolic pressure by highest brachial systolic pressure.
- **PostgreSQL schema:** `ankle_brachial_pressure_index_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `ABPI = Highest Ankle SBP / max(Left Brachial, Right Brachial)`: **Normal (0.90–1.30)**, **Mild–moderate PAD (0.50–0.89)**, **Severe PAD / CLI (<0.50)**, **Non-compressible calcified (>1.30 — order TBI)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Brachial & ankle Doppler pressures (mmHg) | Left brachial systolic BP (mmHg), Right brachial systolic BP (mmHg), Highest ipsilateral ankle (DP or PT) systolic BP (mmHg) |
| 4 | Clinical notes | Clinical notes |

## References

- NICE Clinical Guideline CG147: Peripheral arterial disease: diagnosis and management.
- Gornik HL et al. 2024 ACC/AHA Guideline for the Management of Lower Extremity Peripheral Artery Disease. Circulation. 2024.
