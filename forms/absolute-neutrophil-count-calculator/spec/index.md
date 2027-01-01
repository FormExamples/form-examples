# Absolute Neutrophil Count (ANC) & Neutropenic Sepsis Calculator — Living Domain Specification

## 1. Purpose

Public-domain haematology/oncology calculator implementing `ANC = WBC × (%Segs + %Bands) / 100` with NICE Clinical Guideline CG151 neutropenic sepsis escalation.

## 2. Data Model

Stored in PostgreSQL schema `absolute_neutrophil_count_calculator` with relational tables `patient`, `clinician`, `anc_neutrophil`, `anc_neutrophil_grade`, `anc_neutrophil_grade_rule`, and `anc_neutrophil_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `ANC (×10⁹/L) = WBC × (%Segs + %Bands) / 100`: **Normal (>=1.5)**, **Mild (1.0–1.49)**, **Moderate (above 0.5, below 1.0)**, **Severe neutropenia (<=0.5, the NICE CG151 neutropenic sepsis figure)**.

Thresholds are compared on the unrounded count; the displayed count never crosses one. Fever or signs of sepsis with no calculable count raises the high-priority neutropenic sepsis flag (`F-ANC-FEBRILE-001`): suspected neutropenic sepsis is treated before the count is known.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `neutropenic-sepsis-1hr-emergency`, `incomplete-assessment`, `other`.

## 5. References

- NICE Clinical Guideline CG151: Neutropenic sepsis: prevention and management in people with cancer.
- Freifeld AG et al. Clinical Practice Guideline for the Use of Antimicrobial Agents in Neutropenic Patients with Cancer (IDSA). Clin Infect Dis. 2011.
