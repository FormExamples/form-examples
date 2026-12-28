# Organ Donation Assessment

This example applies its own rules to medical history, organ function, compatibility and consent to classify potential living and deceased donors.

## Scoring system

- **Instrument**: this form's own rule-based donor suitability grade (not the published Donor Risk Index)
- **Eligibility categories**:
  - Suitable: ideal donor, meets all criteria
  - Conditionally suitable: expanded criteria donor, acceptable with additional evaluation
  - Unsuitable: absolute contraindications present
- **Risk levels**:
  - Low: ideal donor profile, no risk factors
  - Moderate: expanded criteria, manageable risk factors
  - High: marginal organ function, significant comorbidities
  - Critical: contraindicated, absolute exclusion criteria present

## Steps

| #   | Step                                    |
| --- | --------------------------------------- |
| 1   | Demographics                            |
| 2   | Donor Type & Registration               |
| 3   | Medical History                         |
| 4   | Organ Function Assessment               |
| 5   | Infectious Disease Screening            |
| 6   | Immunological Assessment                |
| 7   | Surgical Assessment                     |
| 8   | Psychological Assessment (Living Donor) |
| 9   | Ethical & Legal Requirements            |
| 10  | Eligibility & Allocation Decision       |

## Directory structure

```
organ-donation-assessment/
  front-end-with-svelte/
  front-end-with-svelte/
```

## Technology

See [root index.md](../index.md) for technology stacks.
