# A-a Oxygen Gradient & PaO₂/FiO₂ (P/F) Ratio Calculator — Living Domain Specification

## 1. Purpose

Public-domain respiratory physiology calculator implementing the sea-level Alveolar Gas Equation (A-a O2 gradient) and Berlin ARDS PaO2/FiO2 severity stratification.

## 2. Data Model

Stored in PostgreSQL schema `a_a_oxygen_gradient_and_p_f_ratio_calculator` with relational tables `patient`, `clinician`, `aa_pf_oxygen`, `aa_pf_oxygen_grade`, `aa_pf_oxygen_grade_rule`, and `aa_pf_oxygen_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes **PaO₂/FiO₂ (P/F) ratio** (`>300` normal, `201–300` mild, `101–200` moderate, `<=100` severe ARDS) and **A-a O₂ gradient** (`FiO₂×(760−47) − PaCO₂/0.8 − PaO₂`) compared against age-expected normal (`Age/4 + 4`).

A P/F ratio above 300 is reported as `normal-oxygenation` only when PaO₂ is at least 80 mmHg and PaCO₂ is 35–45 mmHg. Otherwise the band is withheld (`''`) and the reason is flagged: PaO₂ below 80 mmHg is hypoxaemia (medium; below 60 mmHg high), PaCO₂ above 45 mmHg is hypercapnia (high), PaCO₂ below 35 mmHg is hypocapnia (medium). These flags are raised in every band, and even when the assessment is incomplete.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `severe-ards-alert`, `elevated-aa-gradient`, `incomplete-assessment`, `other`.

## 5. References

- ARDS Definition Task Force (Ranieri VM et al.). Acute respiratory distress syndrome: the Berlin Definition. JAMA. 2012;307(23):2526–2533.
- West JB. Respiratory Physiology: The Essentials (Alveolar Gas Equation).
