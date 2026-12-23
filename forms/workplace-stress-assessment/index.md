# Workplace Stress Assessment

Workplace stress assessment using the UK HSE Management Standards Indicator Tool to measure perceived stress across seven organizational domains and identify teams or individuals at elevated risk of work-related ill health.

## Scoring system

- **Instrument**: HSE Management Standards Indicator Tool (35 items, 1-5 Likert scale)
- **Range**: 7 domain scores (1.0-5.0 each); overall risk Low / Moderate / High / Very High
- **Domains**: Demands, Control, Manager Support, Peer Support, Relationships, Role, Change
- **Categories** (cut-offs per domain, HSE Analysis Tool user manual, appendix B, table 2; the full table is in [`spec/index.md`](spec/index.md) §3):
  - Low concern: at or above the 80th centile of the HSE 2004 national survey
  - Moderate concern: 50th to 80th centile
  - High concern: 20th to 50th centile
  - Very high concern: below the 20th centile

## Steps

| #   | Step                      |
| --- | ------------------------- |
| 1   | Demographics              |
| 2   | Demands                   |
| 3   | Control                   |
| 4   | Manager Support           |
| 5   | Peer Support              |
| 6   | Relationships             |
| 7   | Role Clarity              |
| 8   | Organizational Change     |
| 9   | Additional Comments       |

## Directory structure

```
workplace-stress-assessment/
  front-end-with-svelte/
  front-end-with-svelte/
```

## Technology

See [root index.md](../index.md) for technology stacks.
