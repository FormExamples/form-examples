# 2023 Duke-ISCVID Criteria for Infective Endocarditis — Living Domain Specification

## 1. Purpose

Public-domain implementation of the 2023 Duke-ISCVID Criteria (Fowler et al., Clin Infect Dis 2023) incorporating modern cardiac CT, FDG-PET/CT, CIED, and expanded microbiologic criteria.

## 2. Data Model

Stored in PostgreSQL schema `duke_criteria_for_infective_endocarditis` with relational tables `patient`, `clinician`, `duke_ie_criteria`, `duke_ie_criteria_grade`, `duke_ie_criteria_grade_rule`, and `duke_ie_criteria_grade_flag`.

## 3. Scoring and Incomplete-Assessment Policy

**Definite IE:** Pathologic criteria OR 2 Major OR (1 Major + >=3 Minor) OR 5 Minor. **Possible IE:** (1 Major + 1–2 Minor) OR 3–4 Minor. **Not meeting criteria:** Otherwise (complete assessment only).

All seven 2023 minor domains are recorded, including imaging (PET/CT within 3 months of implantation) and physical examination (new regurgitation when echocardiography is not available).

An unanswered scored item is never treated as normal or reassuring. When any required scored item is missing, the engine withholds a reassuring band, sets `complete: false` and `provisional: true`, lists the unanswered items in `missingItems`, and raises an `incomplete-assessment` safety flag.

## 4. Safety Flags

Allowed flag categories: `endocarditis-mdt-referral`, `prosthetic-device-imaging`, `incomplete-assessment`, `other`.

## 5. References

- Fowler VG et al. The 2023 Duke-International Society for Cardiovascular Infectious Diseases Criteria for Infective Endocarditis: Updating the Modified Duke Criteria. Clin Infect Dis. 2023;77(4):518–526.
- Delgado V et al. 2023 ESC Guidelines for the management of endocarditis. Eur Heart J. 2023;44(39):3948–4042.
