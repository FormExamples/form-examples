# Canadian C-Spine Rule

Bedside implementation of the published Canadian C-Spine Rule (Stiell et al., JAMA 2001; NEJM 2003) endorsed by NICE NG41 for adult blunt trauma patients who are alert (GCS 15) and haemodynamically stable.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `canadian-c-spine-rule`
- **Summary:** Three-step clinical decision tree for alert (GCS 15), stable blunt trauma patients to safely clear the cervical spine without imaging.
- **PostgreSQL schema:** `canadian_c_spine_rule`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Three-step branching decision tree: Step 1 checks any **high-risk factor** (age >=65, dangerous mechanism, extremity paraesthesias) → immediate imaging; Step 2 checks any **low-risk factor** permitting safe ROM assessment (simple rear-end MVC, sitting in ED, ambulatory, delayed pain, no midline tenderness) → if none, imaging required; Step 3 checks **active 45° bilateral neck rotation** → only if able (and all prior steps complete) is `no-imaging-indicated` returned. The rule's exclusion criteria are not asked: a negative result is flagged with the list to confirm.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | Step 1 — High-risk factors | Age >= 65 years?, Dangerous mechanism (fall >=1 m / 5 stairs, axial load, high-speed MVC >100 km/h, rollover/ejection, motorized recreational vehicle, bicycle collision)?, Paraesthesias in extremities? |
| 4 | Step 2 — Low-risk factors | Simple rear-end MVC (excludes pushed into traffic, bus/truck, rollover, high speed)?, Sitting position in Emergency Department?, Ambulatory at any time since injury?, Delayed onset of neck pain (not immediate)?, Absence of midline cervical-spine tenderness? |
| 5 | Step 3 — Active range of motion | Able to actively rotate neck 45 degrees left AND right? |
| 6 | Clinical notes | Clinical notes |

## References

- Stiell IG et al. The Canadian C-Spine Rule for Radiography in Alert and Stable Trauma Patients. JAMA. 2001;286(15):1841–1848.
- NICE Guideline NG41: Spinal injury: assessment and initial management.
