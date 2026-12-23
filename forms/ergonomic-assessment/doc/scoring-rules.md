# Scoring Rules — Ergonomic Assessment (REBA)

## Rapid Entire Body Assessment (REBA)

The primary instrument is REBA, a postural-loading screening tool for
whole-body work-related musculoskeletal risk.

- Canonical reference: Hignett S, McAtamney L. *Rapid Entire Body
  Assessment (REBA).* Appl Ergon. 2000;31(2):201-205.
  DOI: 10.1016/S0003-6870(99)00039-3. PMID: 10711982.

### Scoring procedure

REBA has two segment groups, each scored from a table:

- Group A: trunk, neck, legs
- Group B: upper arm, lower arm, wrist

1. Score A = table A (neck, trunk, legs) + load score + shock.
2. Score B = table B (upper arm, lower arm, wrist) + coupling score.
3. Score C = table C (score A, score B).
4. REBA score = score C + activity score (1–15).

The engine uses these tables unchanged. It was checked against the REBA
employee assessment worksheet based on the 2000 paper:
https://www.meatinstitute.org/sites/default/files/documents/reba-documentation-tool.pdf

### Regional scores

- **Neck (1 to 3)**: up to 20° flexion 1; more than 20° flexion, or extension, 2. Add 1 if twisted or side-bending.
- **Trunk (1 to 5)**: upright 1; up to 20° flexion or extension 2; 20 to 60° flexion, or more than 20° extension, 3; more than 60° flexion 4. Add 1 if twisted or side-bending.
- **Legs (1 to 4)**: weight on both legs, walking or sitting 1; weight on one leg, or unstable, 2. If not sitting, add 1 for knees bent 30 to 60°, or 2 for more than 60°.
- **Upper arm (1 to 6)**: from 20° extension to 20° flexion 1; more than 20° extension, or 20 to 45° flexion, 2; 45 to 90° flexion 3; more than 90° flexion 4. Add 1 if abducted or rotated, and 1 if the shoulder is raised. Take off 1 if the arm is supported.
- **Lower arm (1 to 2)**: elbow bent 60 to 100° 1; less or more 2.
- **Wrist (1 to 3)**: within 15° of straight 1; more than 15° 2. Add 1 if deviated or twisted.

### Adjustments

- **Load**: under 5 kg 0; 5 to 10 kg 1; over 10 kg 2. Shock or rapid build-up of
  force adds 1.
- **Coupling**: good 0; fair 1; poor 2; unacceptable 3.
- **Activity**: add 1 for each of: a body part held for longer than 1 minute;
  small-range actions repeated more than 4 times a minute; rapid large changes in
  posture, or an unstable base.

### Table A

| Neck | Trunk | Legs 1 | Legs 2 | Legs 3 | Legs 4 |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | 1 | 2 | 3 | 4 |
| 1 | 2 | 2 | 3 | 4 | 5 |
| 1 | 3 | 2 | 4 | 5 | 6 |
| 1 | 4 | 3 | 5 | 6 | 7 |
| 1 | 5 | 4 | 6 | 7 | 8 |
| 2 | 1 | 1 | 2 | 3 | 4 |
| 2 | 2 | 3 | 4 | 5 | 6 |
| 2 | 3 | 4 | 5 | 6 | 7 |
| 2 | 4 | 5 | 6 | 7 | 8 |
| 2 | 5 | 6 | 7 | 8 | 9 |
| 3 | 1 | 3 | 3 | 5 | 6 |
| 3 | 2 | 4 | 5 | 6 | 7 |
| 3 | 3 | 5 | 6 | 7 | 8 |
| 3 | 4 | 6 | 7 | 8 | 9 |
| 3 | 5 | 7 | 8 | 9 | 9 |

### Table B

| Lower arm | Upper arm | Wrist 1 | Wrist 2 | Wrist 3 |
| --- | --- | --- | --- | --- |
| 1 | 1 | 1 | 2 | 2 |
| 1 | 2 | 1 | 2 | 3 |
| 1 | 3 | 3 | 4 | 5 |
| 1 | 4 | 4 | 5 | 5 |
| 1 | 5 | 6 | 7 | 8 |
| 1 | 6 | 7 | 8 | 8 |
| 2 | 1 | 1 | 2 | 3 |
| 2 | 2 | 2 | 3 | 4 |
| 2 | 3 | 4 | 5 | 5 |
| 2 | 4 | 5 | 6 | 7 |
| 2 | 5 | 7 | 8 | 8 |
| 2 | 6 | 8 | 9 | 9 |

### Table C

Rows are score A; columns are score B.

| A \ B | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | 1 | 1 | 2 | 3 | 3 | 4 | 5 | 6 | 7 | 7 | 7 |
| 2 | 1 | 2 | 2 | 3 | 4 | 4 | 5 | 6 | 6 | 7 | 7 | 8 |
| 3 | 2 | 3 | 3 | 3 | 4 | 5 | 6 | 7 | 7 | 8 | 8 | 8 |
| 4 | 3 | 4 | 4 | 4 | 5 | 6 | 7 | 8 | 8 | 9 | 9 | 9 |
| 5 | 4 | 4 | 4 | 5 | 6 | 7 | 8 | 8 | 9 | 9 | 9 | 9 |
| 6 | 6 | 6 | 6 | 7 | 8 | 8 | 9 | 9 | 10 | 10 | 10 | 10 |
| 7 | 7 | 7 | 7 | 8 | 9 | 9 | 9 | 10 | 10 | 11 | 11 | 11 |
| 8 | 8 | 8 | 8 | 9 | 10 | 10 | 10 | 10 | 10 | 11 | 11 | 11 |
| 9 | 9 | 9 | 9 | 10 | 10 | 10 | 11 | 11 | 11 | 12 | 12 | 12 |
| 10 | 10 | 10 | 10 | 11 | 11 | 11 | 11 | 12 | 12 | 12 | 12 | 12 |
| 11 | 11 | 11 | 11 | 11 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 |
| 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 |

### Worked example

Packing 12 kg cases on the bottom layer of a pallet
(https://www.theleansuite.com/templates/reba-assessment-worksheet): neck 2,
trunk 5, legs 2 give 7 in table A; load 2 makes score A 9. Upper arm 3, lower
arm 2, wrist 2 give 5 in table B; fair coupling makes score B 6. Table C gives
10; a rapid change of posture makes REBA 11, very high risk.

### Action levels (Hignett & McAtamney 2000)

| Final score | Risk level | Action |
| --- | --- | --- |
| 1 | Negligible | None necessary |
| 2–3 | Low | Change may be needed |
| 4–7 | Medium | Further investigation, change soon |
| 8–10 | High | Investigate and implement change |
| 11–15 | Very high | Implement change immediately |

The form uses these action levels verbatim.

### Sister instruments referenced (not embedded)

- RULA (Rapid Upper Limb Assessment) — McAtamney L, Corlett EN. *RULA: a
  survey method for the investigation of work-related upper limb
  disorders.* Appl Ergon. 1993;24(2):91-99.
  DOI: 10.1016/0003-6870(93)90080-S. PMID: 15676903.
- OWAS (Ovako Working posture Assessment System) — Karhu O, Kansi P,
  Kuorinka I. *Correcting working postures in industry: a practical method
  for analysis.* Appl Ergon. 1977;8(4):199-201.
  DOI: 10.1016/0003-6870(77)90164-8.

## Manual handling

Step 5 references the Manual Handling Assessment Charts (MAC) developed
by the UK Health and Safety Executive.

- HSE MAC tool: https://www.hse.gov.uk/msd/mac/
- HSE INDG383 *Manual Handling Assessment Charts*:
  https://www.hse.gov.uk/pubns/indg383.htm
- HSE V-MAC (variable load) and ART (Assessment of Repetitive Tasks)
  Tool: https://www.hse.gov.uk/msd/uld/art/

## Manual Handling Operations Regulations 1992

- https://www.legislation.gov.uk/uksi/1992/2793/contents
- Guidance L23 *Manual handling: Manual Handling Operations Regulations
  1992 (as amended)*: https://www.hse.gov.uk/pubns/books/l23.htm

Step 5 captures the MHOR triangle (Task / Individual / Load / Environment,
with Other factors).

## Display Screen Equipment

- *Health and Safety (Display Screen Equipment) Regulations 1992*.
  https://www.legislation.gov.uk/uksi/1992/2792/contents
- HSE L26 *Work with display screen equipment*.
  https://www.hse.gov.uk/pubns/books/l26.htm

Step 2 (workstation setup) follows the L26 DSE checklist items.

## Psychosocial factors

- HSE Management Standards for work-related stress.
  https://www.hse.gov.uk/stress/standards/

Step 9 captures the six Management Standards domains (demands, control,
support, relationships, role, change).

## Other findings

The result is the REBA score alone. Symptoms, workstation setup, vibration,
medical history and psychosocial factors do not add to it: each raises its own
flag. The MAC and ART tools are references for a further assessment; the form
does not score them.
