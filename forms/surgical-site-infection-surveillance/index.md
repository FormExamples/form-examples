# Surgical Site Infection (SSI) Surveillance Form

Public-domain implementation of CDC NHSN / UKHSA Surgical Site Infection surveillance criteria — pairing with Post-Operative Report and WHO Surgical Safety Checklist.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `surgical-site-infection-surveillance`
- **Summary:** CDC NHSN and UKHSA 30/90-day post-operative surveillance classification for Superficial Incisional, Deep Incisional, and Organ/Space SSI.
- **PostgreSQL schema:** `surgical_site_infection_surveillance`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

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

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | CDC NHSN / UKHSA SSI criteria | Purulent drainage from incision or deep drain?, Positive organism from aseptic culture?, Anatomical depth of clinical/imaging findings, Prosthetic implant present (90-day surveillance)? |
| 4 | Clinical notes | Clinical notes |

## References

- CDC National Healthcare Safety Network (NHSN): Surgical Site Infection (SSI) Event Protocol (2024).
- UK Health Security Agency (UKHSA): Protocol for the Surveillance of Surgical Site Infection.
