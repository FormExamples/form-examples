# Safety case notes

Safety considerations for the Heart Health Check form, framed for the UK
Medical Devices Regulations 2002 and MDCG 2019-11 Rev.1 software
classification.

## Intended purpose

To record the cardiovascular risk factors and QRISK3 inputs that support the NHS Health Check programme conversation about lifestyle and
medication decisions in adults aged 40–74 without established CVD.

## Intended users

NHS Health Check practitioners (healthcare assistants, practice nurses,
GPs, pharmacists) operating in a primary-care or community setting.

## Important limitation: no risk calculation

The form does not calculate a 10-year risk, a risk category, or a heart age. NICE
recommends QRISK3, which is licensed software. The report points to the QRISK3
calculator at <https://qrisk.org>.

## Risk classification

Per MDCG 2019-11 Rev.1 Rule 11, a calculator that drives statin or antihypertensive
decisions is **Class IIa**. This form gives no risk result; its findings and flags
still need classification before any clinical use.

## Hazard analysis

| Hazard | Mitigation |
| --- | --- |
| Practitioner expects a QRISK3 result | The form, report, and PDF say that it is not calculated and link to <https://qrisk.org> |
| Unanswered input read as normal | The report and a flag name each missing input |
| Misclassified ethnicity reducing QRISK3 fidelity | Form uses 16-category ethnicity matching ONS 2021 + QRISK3 |
| Single elevated BP reading triggers over-treatment | NICE NG136 requirement for ABPM / HBPM confirmation is surfaced in step 3 helper text |
| Patient outside QRISK3 ages (25–84) | High-priority flag says that QRISK3 is not valid |
| Statin decision without a valid risk | The form gives no statin advice |
| Type 1 diabetes, CKD, FH not differentiated | Step 5 captures these; results page redirects to NG17 / CG71 pathway |
| Privacy of postcode → Townsend → deprivation | Townsend field is optional in the demonstrator; production deployment must follow UK GDPR data-minimization |
| BMI / SBP outside model validation range | Output flags extreme values (BMI < 18.5 or > 50; SBP < 90 or > 220) |

## Safe communication

- The report says plainly that no 10-year risk is calculated.
- The findings are listed as findings, not as a risk score.

## Out of scope

- Familial hypercholesterolaemia screening (use NICE CG71 / Simon Broome
  or Dutch Lipid Clinic criteria).
- Secondary prevention in established CVD.
- Risk stratification of type 1 diabetes (use Steno T1 Risk Engine).
- Risk stratification with type 2 diabetes and the SCORE2-Diabetes age
  range (use the *systematic-coronary-risk-evaluation-2-diabetes* form).

## Post-market surveillance

Report misclassification or workflow incidents via MHRA Yellow Card:
<https://yellowcard.mhra.gov.uk/>.

## References

- MDCG 2019-11 Rev.1.
  <https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en>
- NICE CG181. <https://www.nice.org.uk/guidance/cg181>
- NICE NG136. <https://www.nice.org.uk/guidance/ng136>
- MHRA *Software and AI as a Medical Device.*
  <https://www.gov.uk/government/publications/software-and-artificial-intelligence-ai-as-a-medical-device>
- Hippisley-Cox J et al. BMJ 2017;357:j2099. DOI: 10.1136/bmj.j2099.
