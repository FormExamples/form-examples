# US CDC/FDA VAERS Vaccine Adverse Event Report — Living Domain Specification

## 1. Purpose

Public-domain US CDC/FDA VAERS clinical safety form — pairing directly with Vaccinations Assessment, Vaccinations Checklist, and Adverse Drug Reaction Report.

## 2. Data Model

Stored in PostgreSQL schema `united_states_vaers_vaccine_adverse_event_report` with relational tables `patient`, `clinician`, `us_vaers_report`, `us_vaers_report_grade`, `us_vaers_report_grade_rule`, and `us_vaers_report_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Triages adverse events following immunization across statutory serious criteria and batch traceability: **Non-serious local reaction (0–1)**, **Standard VAERS report (2–3)**, **Mandatory urgent serious-AEFI VAERS report (>=4)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `statutory-serious-aefi`, `missing-lot-traceability`, `incomplete-assessment`, `other`.

## 5. References

- CDC / FDA Vaccine Adverse Event Reporting System (VAERS) Form 2.0 (vaers.hhs.gov).
- National Childhood Vaccine Injury Act (42 U.S.C. § 300aa-25) & VAERS Table of Reportable Events Following Vaccination.
