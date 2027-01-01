# Systemic Corticosteroid Dose Equivalence & Adrenal Safety Calculator

Public-domain pharmacology calculator implementing BNF / Society for Endocrinology glucocorticoid anti-inflammatory equivalence ratios and NHS National Patient Safety Alert (NatPSA/2020/005) adrenal-crisis guardrails.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `corticosteroid-equivalence-calculator`
- **Summary:** Converts systemic doses across hydrocortisone, prednisolone, methylprednisolone, and dexamethasone with NHS Steroid Emergency Card HPA-axis suppression alerts.
- **PostgreSQL schema:** `corticosteroid_equivalence_calculator`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Converts daily dose to **prednisolone-equivalent mg/day** (`20 mg hydrocortisone = 5 mg prednisolone = 4 mg methylprednisolone = 0.75 mg dexamethasone`): **Physiologic/low (<10 mg, <4w)**, **Short-course moderate (10–39 mg, <4w)**, **Supraphysiologic / adrenal suppression risk (>=40 mg or >=5 mg for >=4 weeks)**. The high-priority steroid card flag is raised for >=5 mg/day for >=4 weeks, or >=40 mg/day for longer than 1 week.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Systemic corticosteroid regimen | Systemic corticosteroid, Total daily dose (mg/day), Course duration (weeks) |
| 4 | Clinical notes | Clinical notes |

## References

- British National Formulary (BNF): Glucocorticoid therapy — Equivalent anti-inflammatory doses.
- NHS England National Patient Safety Alert NatPSA/2020/005/NHSPS: Steroid Emergency Card to support early recognition and treatment of adrenal crisis in adults.
