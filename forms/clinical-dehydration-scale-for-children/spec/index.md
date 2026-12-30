# Clinical Dehydration Scale (CDS) for Children — Living Domain Specification

## 1. Purpose

Public-domain implementation of the Clinical Dehydration Scale (Friedman et al., J Pediatr 2004; Goldman et al., Pediatrics 2008) guiding paediatric oral vs intravenous rehydration.

## 2. Data Model

Stored in PostgreSQL schema `clinical_dehydration_scale_for_children` with relational tables `patient`, `clinician`, `paediatric_cds`, `paediatric_cds_grade`, `paediatric_cds_grade_rule`, and `paediatric_cds_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

Sums 4 clinical exam signs (0–2 each, total 0–8): **No dehydration (0)**, **Some dehydration (1–4)**, **Moderate-to-severe dehydration (5–8)**.

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `paediatric-rehydration-escalation`, `incomplete-assessment`, `other`.

## 5. References

- Friedman JN, Goldman RD, Srivastava R, Parkin PC. Development of a clinical dehydration scale for use in children between 1 and 36 months of age. J Pediatr. 2004;145(2):201–207.
- Goldman RD, Friedman JN, Parkin PC. Validation of the clinical dehydration scale for children with acute gastroenteritis. Pediatrics. 2008;122(3):545–549.
