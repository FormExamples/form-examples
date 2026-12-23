# Oxford Hip Score (OHS) — scoring rules

The OHS is the validated 12-item patient-reported outcome measure for hip
osteoarthritis (Dawson J, Fitzpatrick R, Carr A, Murray D. *Questionnaire on
the perceptions of patients about total hip replacement.* J Bone Joint Surg
Br. 1996;78(2):185–190). Each item is scored 0 (worst) to 4 (best); the total
is the sum of the 12 items, 0–48, where 48 is the best possible outcome.

## The 12 items

| # | Item | Column |
| --- | --- | --- |
| 1 | Usual hip pain | `ohs_pain_severity` |
| 2 | Pain in bed at night | `ohs_night_pain` |
| 3 | Sudden, severe pain: shooting, stabbing, or spasms | `ohs_sudden_pain` |
| 4 | Limping when walking | `ohs_limping` |
| 5 | Walking time before the pain becomes severe | `ohs_walking_pain` |
| 6 | Climbing a flight of stairs | `ohs_stairs` |
| 7 | Putting on socks, stockings, or tights | `ohs_dressing_socks` |
| 8 | Pain standing up from a chair after a meal | `ohs_standing_from_chair` |
| 9 | Getting in or out of a car, or using public transport | `ohs_transport` |
| 10 | Washing and drying | `ohs_washing_and_drying` |
| 11 | Household shopping alone | `ohs_shopping` |
| 12 | Pain interfering with usual work | `ohs_work_interference` |

Items and answers follow the published questionnaire, in its order. Kneeling and giving way belong to the Oxford *Knee* Score and are not asked here.

Rule ID: `R-OHS-TOTAL` (engine: `js/ohs-rules.js` / `src/lib/engine/ohs-rules.ts`,
function `scoreOhs`).

## Category banding (this form's operational convention)

Published secondary sources describe the OHS banding with minor variation.
This repository fixes the following four bands and documents them here so the
convention is explicit rather than an undocumented magic number:

| Band | OHS total |
| --- | --- |
| `severe` | 0–19 |
| `moderate` | 20–29 |
| `mild-to-moderate` | 30–39 |
| `satisfactory` | 40–48 |

Function: `ohsCategoryFromTotal(total)`.

## Surgical-candidacy rule IDs

Evaluated in this order — the first matching rule wins:

| Rule ID | Condition | Result |
| --- | --- | --- |
| `R-CANDIDACY-CONSERVATIVE-NOT-EXHAUSTED` | `conservativeMeasuresExhausted === 'no'` | `continue-conservative` |
| `R-CANDIDACY-NOT-INDICATED` | `ohsTotal >= 40` or `kellgrenLawrenceGrade <= 1` | `not-indicated` |
| `R-CANDIDACY-STRONG` | `ohsTotal <= 19` and `kellgrenLawrenceGrade >= 3` | `strong-candidate` |
| `R-CANDIDACY-CANDIDATE` | `ohsTotal <= 29` and `kellgrenLawrenceGrade >= 2` | `candidate` |
| `R-CANDIDACY-MDT-REVIEW` | none of the above | `mdt-review` (fallback) |

While items are unanswered the total is a range; see [spec §3](../spec/index.md). `R-OHS-INCOMPLETE`
replaces `R-OHS-TOTAL`, and `R-CANDIDACY-INCOMPLETE` fires when no recommendation can be given.

A `null` Kellgren and Lawrence grade never satisfies a `>=` threshold, so a
missing imaging grade routes to `mdt-review` rather than silently passing a
band gate.

## Kellgren and Lawrence radiographic grade

0 (none), 1 (doubtful), 2 (minimal), 3 (moderate), 4 (severe). (Kellgren JH,
Lawrence JS. *Radiological assessment of osteo-arthrosis.* Ann Rheum Dis.
1957;16(4):494–502.)

## Clinician override

The clinician may override `finalCandidacy` on step 15 with a mandatory
reason when it differs from `computedCandidacy`. Both values are stored in
`hip_replacement_surgery_evaluation_grade`. Safety flags (see
[`safety-case-notes.md`](./safety-case-notes.md)) are computed independently
and are never suppressed by the override.
