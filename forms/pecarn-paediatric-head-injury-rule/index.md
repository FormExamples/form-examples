# PECARN Paediatric Head Injury Rule

Bedside implementation of the published PECARN Paediatric Head Injury / Trauma Algorithm (Kuppermann et al., Lancet 2009) with distinct validated decision trees for children under 2 years and children 2 years and older.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `pecarn-paediatric-head-injury-rule`
- **Summary:** Age-stratified (<2 years vs >=2 years) paediatric blunt head trauma algorithm identifying children at very low risk of clinically important TBI.
- **PostgreSQL schema:** `pecarn_paediatric_head_injury_rule`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Branches by age (`under-2` vs `2-and-older`). Any high-risk predictor (GCS <15 / altered mental status, palpable skull fracture [<2y], or basilar skull fracture [>=2y]) recommends CT (~4.3–4.4% ciTBI). Any intermediate-risk predictor recommends ED observation vs CT (~0.9% ciTBI). Zero predictors with complete age-specific fields classifies as `very-low-risk-no-ct` (<0.05% ciTBI).

A skull-fracture sign recorded as present for the other age branch (basilar skull fracture signs with `under-2`, or a palpable skull fracture with `2-and-older`), or either sign recorded with no age group, is flagged high priority. Unless a high-risk predictor of the selected branch is also present, the band is withheld (`''`): the age group or the finding may be wrong, so the child must not be classed as intermediate or very low risk.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier, Child age cohort |
| 3 | High-risk predictors | GCS < 15 or other signs of altered mental status (agitation, somnolence, repetitive questioning, slow response)?, (Under 2y) Palpable skull fracture?, (2y and older) Signs of basilar skull fracture? |
| 4 | Intermediate-risk predictors | (Under 2y) Occipital, parietal, or temporal scalp haematoma?, (Under 2y) Loss of consciousness >= 5 seconds?, (Under 2y) Not acting normally according to parent?, (2y and older) Any history of loss of consciousness?, (2y and older) History of vomiting?... |
| 5 | Clinical notes | Clinical notes |

## References

- Kuppermann N et al. Identification of children at very low risk of clinically-important brain injuries after head trauma: a prospective cohort study. Lancet. 2009;374(9696):1160–1170.
