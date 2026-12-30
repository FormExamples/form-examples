# UK Blue Badge Mobility & Hidden-Disability Assessment

Public-domain UK statutory accessibility assessment aligned with Department for Transport Blue Badge Local Authority Guidance (England) — pairing with UK PIP Assessment and Mobility Assessment.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `united-kingdom-blue-badge-mobility-assessment`
- **Summary:** UK Department for Transport Blue Badge eligibility assessment covering automatic awards, physical walking difficulty, and 2019 non-visible (hidden) disability criteria.
- **PostgreSQL schema:** `united_kingdom_blue_badge_mobility_assessment`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Evaluates automatic statutory entitlement, substantial physical walking difficulty, non-visible (hidden) disability journey risk, and >=3-year enduring duration (0–17): **Eligible (>=6)**, **Expert IMA needed (3–5)**, **Does not meet criteria (0–2)**.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | DfT Blue Badge eligibility criteria | Meets automatic statutory Blue Badge criteria (PIP/DLA/Severely Sight Impaired)?, Physical walking difficulty, Non-visible disability causing overwhelming distress or serious safety risk during journeys?, Condition is enduring and substantial (expected >= 3 years)? |
| 4 | Clinical notes | Clinical notes |

## References

- UK Department for Transport: Blue Badge scheme local authority guidance (England), updated 2024.
- Disabled Persons (Badges for Motor Vehicles) (England) Regulations 2000 (as amended 2019 for hidden disabilities).
