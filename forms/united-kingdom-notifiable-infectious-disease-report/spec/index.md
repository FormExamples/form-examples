# UK Notifiable Infectious Disease Report (UKHSA NOIDS) — Living Domain Specification

## 1. Purpose

Public-domain UK statutory public-health form aligned with UKHSA Notification of Infectious Diseases (NOIDS) — enforcing urgent telephone notification on clinical suspicion without waiting for lab confirmation.

## 2. Data Model

Stored in PostgreSQL schema `united_kingdom_notifiable_infectious_disease_report` with relational tables `patient`, `clinician`, `uk_noids_report`, `uk_noids_report_grade`, `uk_noids_report_grade_rule`, and `uk_noids_report_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Triages statutory reporting urgency across disease class, outbreak setting, and IPC isolation: **Not notifiable (0–1)**, **Written NOIDS within 3 days (2–4)**, **Urgent telephone UKHSA HPT immediately (>=5)**.

The setting and isolation points raise the urgency of a notifiable disease; a condition recorded as not notifiable stays `not-statutorily-notifiable`, and no band is given until the disease category is answered.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `urgent-hpt-telephone`, `isolation-breach-risk`, `incomplete-assessment`, `other`.

## 5. References

- Health Protection (Notification) Regulations 2010 (SI 2010/659), Schedule 1.
- UK Health Security Agency (UKHSA): Notifiable diseases and causative organisms: how to report.
