# Apfel Score for Postoperative Nausea and Vomiting (PONV) — Living Domain Specification

## 1. Purpose

Bedside implementation of the published Simplified Apfel PONV Score (Apfel et al., Anesthesiology 1999; SAMBA 4th Consensus Guidelines 2020) — companion to Pre-Anaesthesia Assessment and PACU Record.

## 2. Data Model

Stored in PostgreSQL schema `apfel_score_for_postoperative_nausea_and_vomiting` with relational tables `patient`, `clinician`, `apfel_ponv_score`, `apfel_ponv_score_grade`, `apfel_ponv_score_grade_rule`, and `apfel_ponv_score_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Awards +1 point for each of four independent risk factors (0–4): Female sex, Non-smoker, History of PONV/motion sickness, Anticipated postoperative opioids. Predicted PONV incidence: 0 (10%), 1 (21%), 2 (39%), 3 (61%), 4 (79%). **Low (0–1, complete only)**, **Moderate (2)**, **High (3–4)**.

Prophylaxis advice follows the Fourth Consensus Guidelines (Gan et al. 2020), which recommend multimodal prophylaxis for adults with one or more risk factors (2 antiemetics for 1–2 risk factors): score 0, no routine multimodal prophylaxis (a single antiemetic or rescue treatment as clinically indicated); score 1, 2 antiemetics from distinct classes (the band stays `low-risk`); score 2, 2 antiemetics; score 3–4, 3–4 antiemetics.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `multimodal-antiemetics-indicated`, `incomplete-assessment`, `other`.

## 5. References

- Apfel CC, Läärä E, Koivuranta M, Greim CA, Roewer N. A simplified risk score for predicting postoperative nausea and vomiting. Anesthesiology. 1999;91(3):693–700.
- Gan TJ et al. Fourth Consensus Guidelines for the Management of Postoperative Nausea and Vomiting. Anesth Analg. 2020;131(2):411–448.
