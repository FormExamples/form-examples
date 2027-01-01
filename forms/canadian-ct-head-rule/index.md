# Canadian CT Head Rule

Bedside implementation of the published Canadian CT Head Rule (Stiell et al., Lancet 2001) for adults (age >=16) with minor head injury (GCS 13–15) with witnessed LOC, amnesia, or disorientation.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `canadian-ct-head-rule`
- **Summary:** Validated minor head injury rule identifying high-risk (neurosurgical) and medium-risk (CT-detectable brain injury) patients requiring urgent CT head.
- **PostgreSQL schema:** `canadian_ct_head_rule`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Evaluates five **high-risk** criteria (+3 each: GCS <15 at 2h, open/depressed skull fracture, basal skull fracture sign, >=2 episodes of vomiting, age >=65) and two **medium-risk** criteria (+1 each: retrograde amnesia >=30 min, dangerous mechanism). Bands: `no-ct-indicated` (0, complete only), `medium-risk-ct-indicated` (1–2), `high-risk-ct-urgent` (>=3). The rule's exclusion criteria are not asked: a negative result is flagged with the list to confirm.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | High-risk criteria (neurosurgical intervention) | GCS score < 15 at 2 hours after injury?, Suspected open or depressed skull fracture?, Any sign of basal skull fracture (haemotympanum, raccoon eyes, CSF otorrhoea/rhinorrhoea, Battle sign)?, Two or more episodes of vomiting?, Age >= 65 years? |
| 4 | Medium-risk criteria (brain injury on CT) | Retrograde amnesia >= 30 minutes before impact?, Dangerous mechanism (pedestrian struck, occupant ejected, fall >3 ft / 5 stairs)? |
| 5 | Clinical notes | Clinical notes |

## References

- Stiell IG et al. The Canadian CT Head Rule for patients with minor head injury. Lancet. 2001;357(9266):1391–1396.
- NICE Guideline NG232: Head injury: assessment and early management (2023).
