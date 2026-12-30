# Alvarado Score for Acute Appendicitis (MANTRELS) — Living Domain Specification

## 1. Purpose

Bedside implementation of the published Alvarado (MANTRELS) Score (Alvarado, Ann Emerg Med 1986) combining symptoms, abdominal examination signs, and WBC/neutrophil indices.

## 2. Data Model

Stored in PostgreSQL schema `alvarado_score_for_appendicitis` with relational tables `patient`, `clinician`, `alvarado_score`, `alvarado_score_grade`, `alvarado_score_grade_rule`, and `alvarado_score_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums eight MANTRELS criteria (0–10): Migration (+1), Anorexia (+1), Nausea/vomiting (+1), RLQ Tenderness (+2), Rebound (+1), Elevated temp >=37.3°C (+1), Leukocytosis >10 (+2), Shift to left >75% (+1). **Low (0–4, complete only)**, **Equivocal (5–6)**, **High (7–10)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `urgent-surgical-review`, `peritoneal-irritation`, `incomplete-assessment`, `other`.

## 5. References

- Alvarado A. A practical score for the early diagnosis of acute appendicitis. Ann Emerg Med. 1986;15(5):557–564.
- WSES Jerusalem Guidelines for diagnosis and treatment of acute appendicitis (2020 update).
