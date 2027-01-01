# Acute Gout Clinical Diagnostic Rule (Janssens)

Public-domain implementation of the Janssens Acute Gout Diagnostic Rule (Janssens et al., Arch Intern Med 2010; NICE NG219 gout diagnosis guideline).

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `gout-diagnostic-rule`
- **Summary:** Validated seven-item primary-care monoarthritis diagnostic probability rule (0–13) identifying gout without joint aspiration when score >= 8.
- **PostgreSQL schema:** `gout_diagnostic_rule`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 7 weighted items (0–13 in 0.5-point steps): **Low probability (<=4.0)**, **Intermediate — aspirate joint (4.5–7.5)**, **High probability (>=8.0)**. A septic arthritis caveat is flagged for any red joint, and for any score of 4.5 or more.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Janssens acute gout criteria (0–13) | Male sex, Previous patient-reported arthritis attack, Symptom onset reaching peak within 1 day, Joint erythema / redness, First metatarsophalangeal (1st MTP / podagra) joint involvement... |
| 4 | Clinical notes | Clinical notes |

## References

- Janssens HJ et al. A diagnostic rule for acute gouty arthritis in primary care without joint fluid analysis. Arch Intern Med. 2010;170(13):1120–1126.
- NICE Guideline NG219: Gout: diagnosis and management (2022).
