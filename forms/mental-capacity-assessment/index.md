# Mental Capacity Assessment (MCA 2005)

Structured Mental Capacity Act 2005 (England and Wales) decision-specific assessment recording practicable support steps, the four-part functional test (understand, retain, use/weigh, communicate), diagnostic impairment, causative nexus, and best-interests safeguards.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `mental-capacity-assessment`
- **Summary:** Decision-specific two-stage Mental Capacity Act 2005 assessment with causative nexus, support-principle guard, and best-interests triggers.
- **PostgreSQL schema:** `mental_capacity_assessment`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Applies the statutory MCA 2005 test (including the *PC v City of York* causative nexus): lacks capacity only when (a) practicable support steps were taken, (b) at least one of the four functional abilities is impaired, (c) an impairment/disturbance of mind or brain is present, and (d) the impairment causes the functional inability. Score equals the count of impaired functional abilities (0–4).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessor & context | Assessor name, Assessor role, Date and time, Care setting |
| 2 | Person identification | Patient / person identifier |
| 3 | Specific decision & practicable support | Specific decision to be made, Have all practicable steps been taken to help the person decide? |
| 4 | Functional test (MCA s.3) | Can the person understand the relevant information?, Can the person retain the information long enough to decide?, Can the person use or weigh the information as part of deciding?, Can the person communicate their decision (by any means)? |
| 5 | Diagnostic threshold & causative nexus (MCA s.2) | Is there an impairment or disturbance in the functioning of mind or brain?, Is the functional inability caused by that impairment (causative nexus)? |
| 6 | Safeguards & best interests | Best-interests checklist initiated (if lacking capacity)?, Valid Health & Welfare LPA or Advance Decision (ADRT) in place?, Does the person require an IMCA referral (unbefriended)? |
| 7 | Rationale & clinical notes | Assessment rationale |

## References

- Mental Capacity Act 2005 (c. 9), sections 1–4.
- NICE Guideline NG108: Decision-making and mental capacity.
- Mental Capacity Act 2005 Code of Practice.
