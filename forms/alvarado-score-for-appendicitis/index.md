# Alvarado Score for Acute Appendicitis (MANTRELS)

Bedside implementation of the published Alvarado (MANTRELS) Score (Alvarado, Ann Emerg Med 1986) combining symptoms, abdominal examination signs, and WBC/neutrophil indices.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `alvarado-score-for-appendicitis`
- **Summary:** Ten-point MANTRELS clinical prediction score (0–10) stratifying likelihood of acute appendicitis.
- **PostgreSQL schema:** `alvarado_score_for_appendicitis`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums eight MANTRELS criteria (0–10): Migration (+1), Anorexia (+1), Nausea/vomiting (+1), RLQ Tenderness (+2), Rebound (+1), Elevated temp >=37.3°C (+1), Leukocytosis >10 (+2), Shift to left >75% (+1). **Low (0–4, complete only)**, **Equivocal (5–6)**, **High (7–10)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Symptoms (MAN) | M — Migration of pain to the right iliac fossa?, A — Anorexia (loss of appetite)?, N — Nausea or vomiting? |
| 4 | Clinical signs (TRE) | T — Tenderness in right lower quadrant (RIF)?, R — Rebound tenderness?, E — Elevated temperature (>= 37.3 C)? |
| 5 | Laboratory results (LS) | L — Leukocytosis (WBC > 10.0 x10^9/L)?, S — Left shift (neutrophils > 75%)? |
| 6 | Clinical notes | Clinical notes |

## References

- Alvarado A. A practical score for the early diagnosis of acute appendicitis. Ann Emerg Med. 1986;15(5):557–564.
- WSES Jerusalem Guidelines for diagnosis and treatment of acute appendicitis (2020 update).
