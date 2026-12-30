# Barthel Index for Activities of Daily Living — Living Domain Specification

## 1. Purpose

Public-domain implementation of the original 10-item Barthel Index (Mahoney & Barthel, Md State Med J 1965) scored 0–100 in 5-point increments across feeding, bathing, grooming, dressing, bowels, bladder, toilet use, transfers, mobility, and stairs.

## 2. Data Model

Stored in PostgreSQL schema `barthel_index_for_activities_of_daily_living` with relational tables `patient`, `clinician`, `barthel_adl_index`, `barthel_adl_index_grade`, `barthel_adl_index_grade_rule`, and `barthel_adl_index_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 10 ADL items (0–100, higher is more independent; requires complete assessment for banding): **Total dependency (0–20)**, **Severe dependency (21–60)**, **Moderate dependency (61–90)**, **Slight dependency / Independent (91–100)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `high-care-dependency`, `incontinence-support`, `incomplete-assessment`, `other`.

## 5. References

- Mahoney FI, Barthel DW. Functional Evaluation: The Barthel Index. Md State Med J. 1965;14:61–65.
- Shah S, Vanclay F, Cooper B. Improving the sensitivity of the Barthel Index for stroke rehabilitation. J Clin Epidemiol. 1989;42(8):703–709.
