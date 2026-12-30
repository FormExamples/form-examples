# 2023 Duke-ISCVID Criteria for Infective Endocarditis

Public-domain implementation of the 2023 Duke-ISCVID Criteria (Fowler et al., Clin Infect Dis 2023) incorporating modern cardiac CT, FDG-PET/CT, CIED, and expanded microbiologic criteria.

> **Example only. Not for clinical or official use.** Results have not been validated. Do not use them to make decisions, and do not enter real patient or personal data.

## Scope and summary

- **Form slug:** `duke-criteria-for-infective-endocarditis`
- **Summary:** Updated International Society for Cardiovascular Infectious Diseases (2023) diagnostic classification for Definite, Possible, or Rejected infective endocarditis.
- **PostgreSQL schema:** `duke_criteria_for_infective_endocarditis`
- **Scoring engine:** Deterministic client-side grading in both `front-end-with-html/` and `front-end-with-svelte/` with 100% parity.

## Scoring and grading

**Definite IE:** Pathologic criteria OR 2 Major OR (1 Major + >=3 Minor) OR 5 Minor. **Possible IE:** (1 Major + 1–2 Minor) OR 3–4 Minor. **Not meeting criteria:** Otherwise (complete assessment only).

## Wizard steps

Completed in order on a single continuous single-page wizard.

| # | Step | Key fields |
| --- | --- | --- |
| 1 | Assessment context | Clinician name, Clinician role, Date and time, Care setting |
| 2 | Patient identification | Patient identifier |
| 3 | 2023 Duke-ISCVID pathologic, major & minor criteria | Pathologic criteria met (microorganisms or active endocarditis on valve/embolus histology), Major 1 — Microbiology (2+ positive cultures with typical IE organisms, Coxiella, or PCR/FISH), Major 2 — Imaging / Surgical (vegetation, abscess, dehiscence on echo/CT/FDG-PET or direct inspection), Minor 1 — Predisposition (prosthetic valve, CIED, prior IE, valvular/congenital heart disease, IVDU), Minor 2 — Fever >= 38.0 °C (100.4 °F)... |
| 4 | Clinical notes | Clinical notes |

## References

- Fowler VG et al. The 2023 Duke-International Society for Cardiovascular Infectious Diseases Criteria for Infective Endocarditis: Updating the Modified Duke Criteria. Clin Infect Dis. 2023;77(4):518–526.
- Delgado V et al. 2023 ESC Guidelines for the management of endocarditis. Eur Heart J. 2023;44(39):3948–4042.
