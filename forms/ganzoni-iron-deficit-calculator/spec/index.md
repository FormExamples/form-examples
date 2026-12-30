# Ganzoni Formula IV Iron Deficit Calculator — Living Domain Specification

## 1. Purpose

Public-domain haematology dosing calculator implementing the Ganzoni Equation (Ganzoni, Schweiz Med Wochenschr 1970) with ferric carboxymaltose / derisomaltose single-dose safety guards.

## 2. Data Model

Stored in PostgreSQL schema `ganzoni_iron_deficit_calculator` with relational tables `patient`, `clinician`, `ganzoni_iron`, `ganzoni_iron_grade`, `ganzoni_iron_grade_rule`, and `ganzoni_iron_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `Total Iron Deficit (mg) = Weight_kg × (Target_Hb − Actual_Hb) × 2.4 + Stores` (500 mg if >=35 kg, else 15 mg/kg): **Stores repletion only (<=500 mg)**, **Single IV infusion (501–1,000 mg)**, **Split multi-dose IV iron (>1,000 mg)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `split-infusion-required`, `incomplete-assessment`, `other`.

## 5. References

- Ganzoni AM. Intravenous iron-dextran: therapeutic and experimental possibilities. Schweiz Med Wochenschr. 1970;100(7):301–303.
- British Society of Gastroenterology (BSG) Guidelines for the management of iron deficiency anaemia in adults. Gut. 2021.
