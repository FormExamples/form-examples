# United States POLST — Portable Medical Orders — Living Domain Specification

## 1. Purpose

Structured United States Portable Orders for Life-Sustaining Treatment (National POLST) form — the US counterpart to the UK ReSPECT emergency care and treatment plan.

## 2. Data Model

Stored in PostgreSQL schema `united_states_polst_portable_medical_orders` with relational tables `patient`, `clinician`, `us_polst_order`, `us_polst_order_grade`, `us_polst_order_grade_rule`, and `us_polst_order_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Validates National POLST structural consistency (Attempt CPR in Section A requires Full Treatment in Section B) and mandatory dual signatures (licensed clinician + patient or legally authorized surrogate). Bands: `valid-full-code`, `valid-dnr-order`, `invalid-conflict-or-unsigned`.

Section letters follow the National POLST Form (2025): A CPR, B initial treatment orders, C additional orders (not captured by this form), D medically assisted nutrition, E and F signatures. The Section D answers are `long-term` (provide nutrition through a new or existing feeding tube), `trial-period` (time-limited trial), `none` (no nutrition through a feeding tube) and `not-discussed` (not discussed or no decision made; provide standard of care). `not-discussed` is an answer; an empty value is not.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `cpr-treatment-conflict`, `missing-statutory-signature`, `incomplete-assessment`, `other`.

## 5. References

- National POLST Paradigm: National POLST Form & Clinician Guidance (polst.org).
