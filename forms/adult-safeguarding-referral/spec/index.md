# Adult Safeguarding Referral (Care Act 2014 s.42) — Living Domain Specification

## 1. Purpose

Adult safeguarding referral form aligned with England's Care Act 2014 section 42 and Making Safeguarding Personal principles — the adult counterpart to Child Safeguarding Referral.

## 2. Data Model

Stored in PostgreSQL schema `adult_safeguarding_referral` with relational tables `patient`, `clinician`, `adult_safeguarding_referral`, `adult_safeguarding_referral_grade`, `adult_safeguarding_referral_grade_rule`, and `adult_safeguarding_referral_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Evaluates the three statutory Care Act 2014 s.42 enquiry criteria (care and support needs, experiencing or at risk of abuse/neglect, unable to protect self) plus immediate danger, suspected crime, coercion/duress, others at risk, and Making Safeguarding Personal consent.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

### Wider risk factors

Suspected crime, others at risk and coercion are required answers: a blank one
leaves the referral incomplete. When any of them is `yes` and the s.42
threshold is not met (and there is no immediate danger), the band is at least
`early-help-and-support`, never `no-safeguarding-action`. A suspected crime
(`F-SG-CRIME-001`), others at risk (`F-SG-OTHERS-001`) and coercion
(`F-SG-COERCION-001`) each raise a high-priority flag, whether or not the
assessment is complete.

## 4. Safety Flags

Allowed flag categories: `immediate-danger`, `suspected-criminal-offence`, `public-interest-override`, `consent-discussion-needed`, `incomplete-assessment`, `other`.

## 5. References

- Care Act 2014 (c. 23), section 42 (Enquiry by local authority).
- DHSC Care and Support Statutory Guidance, Chapter 14: Safeguarding.
- NICE Guideline NG189: Safeguarding adults in care homes.
