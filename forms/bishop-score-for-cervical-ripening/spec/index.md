# Bishop Score for Cervical Ripening — Living Domain Specification

## 1. Purpose

Bedside implementation of the published Bishop Score (Bishop, Obstet Gynecol 1964; NICE NG207) guiding cervical ripening versus direct amniotomy/oxytocin induction of labour — companion to the Partogram.

## 2. Data Model

Stored in PostgreSQL schema `bishop_score_for_cervical_ripening` with relational tables `patient`, `clinician`, `bishop_score`, `bishop_score_grade`, `bishop_score_grade_rule`, and `bishop_score_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums dilation (0–3), effacement (0–3), fetal station (0–3), consistency (0–2), and position (0–2) for a total of 0–13 (complete assessment required): **Unfavourable (0–6)**, **Intermediate (7)**, **Favourable (>=8)**. NICE NG207 1.3.7–1.3.9: a score of 6 or less calls for cervical ripening (dinoprostone or low-dose oral misoprostol; a mechanical method if pharmacological methods are unsuitable); a score of more than 6 (the intermediate and favourable bands) calls for amniotomy and an intravenous oxytocin infusion. NG207 gives 8 or more as the score that generally indicates a ready cervix.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `cervical-ripening-indicated`, `incomplete-assessment`, `other`.

## 5. References

- Bishop EH. Pelvic scoring for elective induction. Obstet Gynecol. 1964;24:266–268.
- NICE Guideline NG207: Inducing labour (2021).
