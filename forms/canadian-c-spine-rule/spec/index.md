# Canadian C-Spine Rule — Living Domain Specification

## 1. Purpose

Bedside implementation of the published Canadian C-Spine Rule (Stiell et al., JAMA 2001; NEJM 2003) endorsed by NICE NG41 for adult blunt trauma patients who are alert (GCS 15) and haemodynamically stable.

## 2. Data Model

Stored in PostgreSQL schema `canadian_c_spine_rule` with relational tables `patient`, `clinician`, `canadian_c_spine_rule`, `canadian_c_spine_rule_grade`, `canadian_c_spine_rule_grade_rule`, and `canadian_c_spine_rule_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Three-step branching decision tree: Step 1 checks any **high-risk factor** (age >=65, dangerous mechanism, extremity paraesthesias) → immediate imaging; Step 2 checks any **low-risk factor** permitting safe ROM assessment (simple rear-end MVC, sitting in ED, ambulatory, delayed pain, no midline tenderness) → if none, imaging required; Step 3 checks **active 45° bilateral neck rotation** → only if able (and all prior steps complete) is `no-imaging-indicated` returned.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

**Exclusion criteria are not asked by this form.** The rule does not apply to: age under 16; GCS below 15; grossly abnormal vital signs; injury more than 48 hours ago; penetrating trauma; acute paralysis; known vertebral disease; previous cervical spine surgery or injury; return visit for the same injury; pregnancy. Every `no-imaging-indicated` result therefore raises a `medium` priority flag (`F-CCR-EXCL-001`, category `other`), and the high-risk step lists the criteria.

Allowed flag categories: `neurological-deficit`, `cervical-imaging-required`, `incomplete-assessment`, `other`.

## 5. References

- Stiell IG et al. The Canadian C-Spine Rule for Radiography in Alert and Stable Trauma Patients. JAMA. 2001;286(15):1841–1848.
- NICE Guideline NG41: Spinal injury: assessment and initial management.
