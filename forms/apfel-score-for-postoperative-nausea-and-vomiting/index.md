# Apfel Score for Postoperative Nausea and Vomiting (PONV)

Bedside implementation of the published Simplified Apfel PONV Score (Apfel et al., Anesthesiology 1999; SAMBA 4th Consensus Guidelines 2020) — companion to Pre-Anaesthesia Assessment and PACU Record.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `apfel-score-for-postoperative-nausea-and-vomiting`
- **Summary:** Four-factor simplified PONV risk score (0–4) guiding prophylactic antiemetic combinations and anaesthetic technique.
- **PostgreSQL schema:** `apfel_score_for_postoperative_nausea_and_vomiting`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Awards +1 point for each of four independent risk factors (0–4): Female sex, Non-smoker, History of PONV/motion sickness, Anticipated postoperative opioids. Predicted PONV incidence: 0 (10%), 1 (21%), 2 (39%), 3 (61%), 4 (79%). **Low (0–1, complete only)**, **Moderate (2)**, **High (3–4)**. Antiemetic advice (Gan et al. 2020): 0 risk factors, none routinely; 1–2, two antiemetics; 3–4, three to four.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Apfel PONV risk factors (each +1) | Female sex?, Non-smoker?, History of PONV or motion sickness?, Postoperative opioids anticipated? |
| 4 | Clinical notes | Clinical notes |

## References

- Apfel CC, Läärä E, Koivuranta M, Greim CA, Roewer N. A simplified risk score for predicting postoperative nausea and vomiting. Anesthesiology. 1999;91(3):693–700.
- Gan TJ et al. Fourth Consensus Guidelines for the Management of Postoperative Nausea and Vomiting. Anesth Analg. 2020;131(2):411–448.
