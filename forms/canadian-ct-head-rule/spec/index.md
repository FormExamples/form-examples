# Canadian CT Head Rule — Living Domain Specification

## 1. Purpose

Bedside implementation of the published Canadian CT Head Rule (Stiell et al., Lancet 2001) for adults (age >=16) with minor head injury (GCS 13–15) with witnessed LOC, amnesia, or disorientation.

## 2. Data Model

Stored in PostgreSQL schema `canadian_ct_head_rule` with relational tables `patient`, `clinician`, `canadian_ct_head_rule`, `canadian_ct_head_rule_grade`, `canadian_ct_head_rule_grade_rule`, and `canadian_ct_head_rule_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Evaluates five **high-risk** criteria (+3 each: GCS <15 at 2h, open/depressed skull fracture, basal skull fracture sign, >=2 episodes of vomiting, age >=65) and two **medium-risk** criteria (+1 each: retrograde amnesia >=30 min, dangerous mechanism). Bands: `no-ct-indicated` (0, complete only), `medium-risk-ct-indicated` (1–2), `high-risk-ct-urgent` (>=3).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

**Exclusion criteria are not asked by this form.** The rule does not apply to: age under 16; anticoagulant use or bleeding disorder; seizure after injury; GCS below 13; no loss of consciousness, amnesia or disorientation; no clear history of trauma; obvious penetrating or depressed skull injury; acute focal neurological deficit; unstable vital signs; injury more than 24 hours ago; return visit for the same injury; pregnancy. Every `no-ct-indicated` result therefore raises a `medium` priority flag (`F-CCHR-EXCL-001`, category `other`), and the high-risk step lists the criteria.

Allowed flag categories: `neurosurgical-high-risk`, `ct-head-indicated`, `incomplete-assessment`, `other`.

## 5. References

- Stiell IG et al. The Canadian CT Head Rule for patients with minor head injury. Lancet. 2001;357(9266):1391–1396.
- NICE Guideline NG232: Head injury: assessment and early management (2023).
