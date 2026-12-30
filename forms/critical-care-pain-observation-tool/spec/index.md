# Critical-Care Pain Observation Tool (CPOT) — Living Domain Specification

## 1. Purpose

Bedside implementation of the published Critical-Care Pain Observation Tool (CPOT; Gélinas et al., Am J Crit Care 2006; SCCM PADIS Guidelines) identifying clinically significant pain (CPOT >= 3) in critically ill patients unable to self-report.

## 2. Data Model

Stored in PostgreSQL schema `critical_care_pain_observation_tool` with relational tables `patient`, `clinician`, `cpot_pain_tool`, `cpot_pain_tool_grade`, `cpot_pain_tool_grade_rule`, and `cpot_pain_tool_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums four behavioural indicators (0–2 each, total 0–8): **No significant pain (0–2, complete only)**, **Significant pain (3–4)**, **Severe pain (5–8)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `significant-icu-pain`, `ventilator-dyssynchrony`, `incomplete-assessment`, `other`.

## 5. References

- Gélinas C, Fillion L, Puntillo KA, Viens C, Fortier M. Validation of the Critical-Care Pain Observation Tool in adult patients. Am J Crit Care. 2006;15(4):420–427.
- Devlin JW et al. SCCM Clinical Practice Guidelines for the Prevention and Management of Pain, Agitation/Sedation, Delirium, Immobility, and Sleep Disruption (PADIS). Crit Care Med. 2018.
