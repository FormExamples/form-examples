# Maddrey's Discriminant Function for Alcoholic Hepatitis

Public-domain implementation of Maddrey's Discriminant Function (Maddrey et al., Gastroenterology 1978; EASL/AASLD alcoholic hepatitis guidelines) — completing the hepatology suite alongside Child-Pugh, MELD, and FIB-4.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `maddrey-discriminant-function-for-alcoholic-hepatitis`
- **Summary:** Prognostic severity calculator (4.6 × [PT − Control PT] + Bilirubin mg/dL) identifying severe alcoholic hepatitis (mDF >= 32) for corticosteroid evaluation.
- **PostgreSQL schema:** `maddrey_discriminant_function_for_alcoholic_hepatitis`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Computes `mDF = 4.6 × (Patient PT − Control PT) + (Bilirubin µmol/L / 17.1)`. **Non-severe (< 32, complete only)** vs **Severe alcoholic hepatitis (>= 32)** with mandatory pre-steroid infection-screen guardrail.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Coagulation, bilirubin & infection screen | Patient prothrombin time (seconds), Laboratory control PT (seconds), Serum total bilirubin (µmol/L; divide by 17.1 for mg/dL), Active infection excluded (blood/urine cultures, CXR, ascitic tap if present)? |
| 4 | Clinical notes | Clinical notes |

## References

- Maddrey WC et al. Corticosteroid therapy of alcoholic hepatitis. Gastroenterology. 1978;75(2):193–199.
- EASL Clinical Practice Guidelines: Management of alcohol-related liver disease. J Hepatol. 2018;69(1):154–181.
