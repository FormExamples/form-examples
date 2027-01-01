# Adult Safeguarding Referral (Care Act 2014 s.42)

Adult safeguarding referral form aligned with England's Care Act 2014 section 42 and Making Safeguarding Personal principles — the adult counterpart to Child Safeguarding Referral.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `adult-safeguarding-referral`
- **Summary:** Statutory Care Act 2014 section 42 referral form with three-criteria threshold, Making Safeguarding Personal consent, and public-interest override checks.
- **PostgreSQL schema:** `adult_safeguarding_referral`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

Evaluates the three statutory Care Act 2014 s.42 enquiry criteria (care and support needs, experiencing or at risk of abuse/neglect, unable to protect self) plus immediate danger, suspected crime, coercion/duress, others at risk, and Making Safeguarding Personal consent.

A suspected crime, others at risk or coercion raises a high-priority flag and
rules out "no safeguarding action", even when the s.42 criteria are not met.

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Referrer details | Referrer name, Role, Date and time, Setting |
| 2 | Adult at risk | Adult identifier |
| 3 | Care Act 2014 s.42 criteria | 1. Does the adult have needs for care and support (whether or not met)?, 2. Is the adult experiencing, or at risk of, abuse or neglect?, 3. As a result of those needs, is the adult unable to protect themselves?, Primary category of abuse or neglect |
| 4 | Immediate risk & public-interest factors | Is the adult in immediate danger right now?, Is a criminal offence suspected?, Are other adults or children at risk of harm?, Is coercion, undue influence, or duress suspected? |
| 5 | Making Safeguarding Personal | Has the adult consented to this safeguarding referral?, Adult's wishes and desired outcomes |
| 6 | Incident summary | Factual summary of concern |

## References

- Care Act 2014 (c. 23), section 42 (Enquiry by local authority).
- DHSC Care and Support Statutory Guidance, Chapter 14: Safeguarding.
- NICE Guideline NG189: Safeguarding adults in care homes.
