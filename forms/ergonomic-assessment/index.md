# Ergonomic Assessment

Workplace ergonomic evaluation using the REBA (Rapid Entire Body Assessment) for musculoskeletal risk.

## Scoring system

- **Instrument**: REBA (Rapid Entire Body Assessment)
- **Range**: 1-15
- **Categories**:
  - 1: Negligible risk, no action required
  - 2-3: Low risk, change may be needed
  - 4-7: Medium risk, further investigation and change soon
  - 8-10: High risk, investigate and implement change
  - 11-15: Very high risk, implement change immediately
- **Source**: Hignett S, McAtamney L. Applied Ergonomics 2000;31(2):201-205. The tables are in [`doc/scoring-rules.md`](doc/scoring-rules.md).
- **Method**: score A is table A (neck, trunk, legs) plus the load and shock score. Score B is table B (upper arm, lower arm, wrist) plus the coupling score. The REBA score is table C (score A, score B) plus the activity score.
- **Inputs**: twelve. The assessor records the six regional scores; the form asks for the load weight, shock, coupling and the three activity questions.
- **Not part of the score**: workstation setup, symptoms, vibration, medical history and psychosocial factors. They raise flags.
- **Incomplete**: while an input is missing there is no score. The risk level is withheld if it could still be negligible, and is otherwise shown as provisional ("at least").

## Steps

| #   | Step                          |
| --- | ----------------------------- |
| 1   | Demographics                  |
| 2   | Workstation Setup             |
| 3   | Posture Assessment            |
| 4   | Repetitive Tasks              |
| 5   | Manual Handling               |
| 6   | Current Symptoms              |
| 7   | Medical History               |
| 8   | Current Interventions         |
| 9   | Psychosocial Factors          |
| 10  | Recommendations & Action Plan |

## Directory structure

```
ergonomic-assessment/
  front-end-with-svelte/
  front-end-with-svelte/
  back-end-with-axum/
```

## Technology

See [root index.md](../index.md) for technology stacks.
