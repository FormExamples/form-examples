# International Prostate Symptom Score (IPSS)

Public-domain implementation of the AUA/WHO International Prostate Symptom Score (Barry et al., J Urol 1992; NICE CG97) — companion to Urology Assessment.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `international-prostate-symptom-score`
- **Summary:** Standard seven-symptom lower urinary tract symptom (LUTS/BPH) severity scale (0–35) plus Quality-of-Life bother index (0–6).
- **PostgreSQL schema:** `international_prostate_symptom_score`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Sums 7 LUTS items (0–5 each, total 0–35): **Mild (0–7)**, **Moderate (8–19)**, **Severe (20–35)**, with separate Quality-of-Life bother tracking (0–6; flag at >=4).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | IPSS urinary symptoms (past month) | 1. Incomplete emptying sensation, 2. Frequency (urinating again within 2 hours), 3. Intermittency (stopping and starting), 4. Urgency (difficulty postponing urination), 5. Weak urinary stream... |
| 4 | Clinical notes | Clinical notes |

## References

- Barry MJ et al. The American Urological Association symptom index for benign prostatic hyperplasia. J Urol. 1992;148(5):1549–1557.
- NICE Guideline CG97: Lower urinary tract symptoms in men: management.
