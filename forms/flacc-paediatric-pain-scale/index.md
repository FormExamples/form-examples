# FLACC Paediatric Pain Scale

Bedside implementation of the published FLACC Scale (Merkel et al., Pediatr Nurs 1997) scoring five behavioural domains (0–2 each, total 0–10) to guide paediatric analgesia.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `flacc-paediatric-pain-scale`
- **Summary:** Behavioural pain assessment (0–10) for infants, young children (2 months–7 years), and non-verbal patients: Face, Legs, Activity, Cry, Consolability.
- **PostgreSQL schema:** `flacc_paediatric_pain_scale`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums Face, Legs, Activity, Cry, and Consolability (0–2 each, total 0–10): **Relaxed/comfortable (0, complete only)**, **Mild discomfort (1–3)**, **Moderate pain (4–6)**, **Severe discomfort/pain (7–10)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | FLACC behavioural domains (0–2 each) | F — Face, L — Legs, A — Activity, C — Cry, C — Consolability |
| 4 | Clinical notes | Clinical notes |

## References

- Merkel SI, Voepel-Lewis T, Shayevitz JR, Malviya S. The FLACC: a behavioral scale for scoring postoperative pain in young children. Pediatr Nurs. 1997;23(3):293–297.
- RCPCH / APAGBI Good Practice in Postoperative and Procedural Pain Management.
