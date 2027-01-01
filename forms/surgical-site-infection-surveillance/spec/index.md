# Surgical Site Infection (SSI) Surveillance Form — Living Domain Specification

## 1. Purpose

Public-domain implementation of CDC NHSN / UKHSA Surgical Site Infection surveillance criteria — pairing with Post-Operative Report and WHO Surgical Safety Checklist.

## 2. Data Model

Stored in PostgreSQL schema `surgical_site_infection_surveillance` with relational tables `patient`, `clinician`, `ssi_surveillance`, `ssi_surveillance_grade`, `ssi_surveillance_grade_rule`, and `ssi_surveillance_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Classifies surgical wounds as **No SSI**, **Superficial Incisional SSI** or **Deep / Organ-Space SSI**; a prosthetic implant adds an urgent-review flag.

The class follows the CDC NHSN rule: tissue depth decides it, and findings are not added up.

| Depth recorded | Purulent drainage or positive culture | Class |
| --- | --- | --- |
| Organ/space or deep incisional | any | `deep-or-organ-space-ssi`, high-priority flag |
| Superficial only | at least one | `superficial-incisional-ssi` |
| Superficial only | neither | `no-ssi-identified` (complete records only), medium-priority review flag |
| None (clean wound) | at least one | withheld (contradiction), high-priority flag |
| Not recorded | at least one | withheld, high-priority flag |
| None | neither | `no-ssi-identified` (complete records only) |

The score is an informational tally of the findings; it does not decide the class.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `prosthetic-infection-alert`, `incomplete-assessment`, `other`.

## 5. References

- CDC National Healthcare Safety Network (NHSN): Surgical Site Infection (SSI) Event Protocol (2024).
- UK Health Security Agency (UKHSA): Protocol for the Surveillance of Surgical Site Infection.
