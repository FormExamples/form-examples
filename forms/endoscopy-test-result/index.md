# Endoscopy Test Result

A UK NHS-aligned gastrointestinal endoscopy procedure result (report) covering OGD, colonoscopy, flexible sigmoidoscopy, ERCP, EUS, and capsule endoscopy — completing the pair with Endoscopy Test Request.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `endoscopy-test-result`
- **Summary:** Structured GI endoscopy procedure report with four-axis grading (classification, severity, completeness, follow-up urgency).
- **PostgreSQL schema:** `endoscopy_test_result`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Four-axis deterministic interpretation engine: Axis A result classification (`normal`/`abnormal`/`critical`/`inconclusive`), Axis B abnormality severity (`none`/`minor`/`moderate`/`major`), Axis C report completeness (0–100%), and Axis D follow-up urgency (`routine`/`recommended`/`urgent`/`critical-alert`). Suspected malignancy, active GI bleeding, or perforation auto-escalates to `critical-alert`.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Report identification | Originating request reference, Report status, Date performed, Date reported |
| 2 | Procedure details | Endoscopy procedure, Anatomical extent reached, Mucosal visibility / preparation quality, Sedation / analgesia administered, Clinical history & indication |
| 3 | Structured findings & complications | Mass lesion or suspected malignancy, Active GI bleeding identified, Oesophageal or gastric varices, Stricture or luminal obstruction, Peptic or mucosal ulcer... |
| 4 | Impression & communication | Findings narrative, Clinical impression, Structured reporting label, Recommended follow-up, Critical result communicated to clinical team... |

## References

- British Society of Gastroenterology (BSG) / JAG Endoscopy Quality Standards (2023).
- NICE NG12: Suspected cancer: recognition and referral.
- ESGE / BSG Guidelines on Gastrointestinal Endoscopy Reporting.
