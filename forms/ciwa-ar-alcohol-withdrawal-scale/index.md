# CIWA-Ar Alcohol Withdrawal Scale

Public-domain implementation of the Revised Clinical Institute Withdrawal Assessment for Alcohol (CIWA-Ar; Sullivan et al., Br J Addict 1989; NICE CG100) for monitoring acute alcohol withdrawal severity.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `ciwa-ar-alcohol-withdrawal-scale`
- **Summary:** Clinical Institute Withdrawal Assessment for Alcohol, Revised (0–67): 10-item bedside scale guiding symptom-triggered benzodiazepine therapy.
- **PostgreSQL schema:** `ciwa_ar_alcohol_withdrawal_scale`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Scores nine symptoms 0–7 (nausea/vomiting, tremor, paroxysmal sweats, anxiety, agitation, tactile/auditory/visual disturbances, headache) plus orientation 0–4 (total 0–67). **Absent/Mild (0–9, complete only)**, **Moderate (10–19)**, **Severe (>=20)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | CIWA-Ar 10-item assessment | Nausea and vomiting (0–7), Tremor (0–7), Paroxysmal sweats (0–7), Anxiety (0–7), Agitation (0–7)... |
| 4 | Clinical notes | Clinical notes |

## References

- Sullivan JT, Sykora K, Schneiderman J, Naranjo CA, Sellers EM. Assessment of alcohol withdrawal: the revised Clinical Institute Withdrawal Assessment for Alcohol scale (CIWA-Ar). Br J Addict. 1989;84(11):1353–1357.
- NICE Clinical Guideline CG100: Alcohol-use disorders: diagnosis and management of physical complications.
