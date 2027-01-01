# PASI — Psoriasis Area and Severity Index — Living Domain Specification

## 1. Purpose

Public-domain implementation of the Psoriasis Area and Severity Index (Fredriksson & Pettersson, Dermatologica 1978; NICE CG153) — companion to Dermatology Assessment.

## 2. Data Model

Stored in PostgreSQL schema `pasi_psoriasis_area_and_severity_index` with relational tables `patient`, `clinician`, `pasi_psoriasis`, `pasi_psoriasis_grade`, `pasi_psoriasis_grade_rule`, and `pasi_psoriasis_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Computes `PASI = 0.1*Ah*Sh + 0.2*Au*Su + 0.3*At*St + 0.4*Al*Sl` (each Area 0–6; each Severity sum Erythema+Induration+Desquamation 0–12; total 0.0–72.0): **Mild (<5.0)**, **Moderate (5.0–9.9)**, **Severe / systemic-biologic threshold (>=10.0)**.

A region with severity signs and area 0 is a contradiction: no total is given.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `systemic-biologic-threshold`, `incomplete-assessment`, `other`.

## 5. References

- Fredriksson T, Pettersson U. Severe psoriasis — oral therapy with a new retinoid. Dermatologica. 1978;157(4):238–244.
- NICE Guideline CG153: Psoriasis: assessment and management.
