# GI Symptom Grading Rules

The gastroenterology assessment captures upper-GI, lower-GI, hepatic and
pancreatic symptoms, together with explicit "alarm" features known in
the UK gastroenterology literature as the **ALARMS** mnemonic. The
engine adds points for each finding to give a composite severity
(Minimal / Mild / Moderate / Severe / Very Severe) and emits red-flag
alerts on the summary step.

There is **no canonical single composite "GI symptom severity score"**
in the same way the DLQI or ECOG exist. Specific scored instruments are
available for individual conditions (IBS-SSS for irritable bowel
syndrome, GerdQ for reflux, HBI for Crohn's, SCCAI for ulcerative
colitis, Rome IV criteria for functional GI disorders). Those are not
reproduced in this assessment. The points and bands here are this form's
own and are not validated.

## ALARMS red-flag features

Source: NICE NG12 *Suspected cancer: recognition and referral* — upper
and lower GI sections (https://www.nice.org.uk/guidance/ng12) and the
British Society of Gastroenterology (BSG) dyspepsia guidance.

| Letter | Feature | Meaning |
| --- | --- | --- |
| A | Anaemia (iron deficiency) | Red-flag — suspected upper GI / colorectal pathology |
| L | Loss of weight (unintentional) | Red-flag — suspected malignancy |
| A | Anorexia | Red-flag |
| R | Recent onset progressive symptoms | Red-flag |
| M | Melaena or haematemesis | Critical — urgent endoscopy / admission |
| S | Swallowing difficulty (dysphagia) | Critical — 2-week-wait upper GI referral |

An alarm feature the form asks about (weight loss, dysphagia, rectal
bleeding, jaundice) raises a high-priority flag whatever the composite
severity. The form does not ask about anaemia, melaena, haematemesis, a
mass or a FIT result.

## Lower GI red flags

Source: NICE NG12 Section 1.3 (Lower GI tract cancers).

| Feature | Meaning |
| --- | --- |
| Rectal bleeding (visible blood) without anal symptoms in adults ≥ 50 | Red-flag — colorectal 2-week-wait |
| Change in bowel habit > 6 weeks in adults ≥ 60 | Red-flag |
| Iron-deficiency anaemia in any adult | Red-flag |
| Palpable abdominal or rectal mass | Critical |
| FIT (faecal immunochemical test) > 10 µg Hb/g | Red-flag |

The FIT threshold is from NICE DG30 *Quantitative faecal immunochemical
tests to guide referral for colorectal cancer in primary care*
(https://www.nice.org.uk/guidance/dg30).

## Severity bands

Points are listed in `gi-rules`. The total is banded:

| Points | Band |
| --- | --- |
| 0-10 | Minimal |
| 11-20 | Mild |
| 21-30 | Moderate |
| 31-40 | Severe |
| 41 or more | Very Severe |

## Unanswered questions

While a scored question is unanswered there is no total. Minimal is shown
as "Incomplete"; Mild to Severe as "At least …"; Very Severe is final.
`FLAG-INCOMPLETE-001` names the missing answers. Other flags do not wait.
