# MCAS symptom scoring rules

## Background

Mast Cell Activation Syndrome (MCAS) is a heterogeneous disorder defined by
the combination of:

1. Recurrent symptoms consistent with mast cell mediator release affecting
   ≥2 organ systems.
2. Objective biochemical evidence of mast cell activation (transient rise in
   serum tryptase above baseline).
3. Response to mast-cell-directed therapy (H1/H2 antihistamines, cromolyn,
   leukotriene receptor antagonists, anti-IgE).

Two diagnostic frameworks are in widespread use:

- **Consensus-1 (Akin et al. 2010; Valent et al. 2012, 2019)** — restrictive
  WHO-aligned criteria; requires a tryptase rise of ≥(1.2 × baseline + 2 ng/mL) during a
  symptomatic episode.
- **Consensus-2 (Afrin et al. 2020)** — broader criteria with more weight on
  symptoms.

The form implements neither. Its score is this form's own total of symptom
severity: it describes how much a patient is troubled by symptoms, and it does
not say how likely MCAS is. Diagnosis needs the criteria above.

Worked example of the Consensus-1 tryptase rule: with a baseline of 8 ng/mL, the
level during an episode must reach 1.2 × 8 + 2 = 11.6 ng/mL. The form records one
tryptase level, so it cannot test this rule.

## References

- Valent P, Akin C, Arock M, et al. *Definitions, criteria and global
  classification of mast cell disorders with special reference to mast cell
  activation syndromes: a consensus proposal*. Int Arch Allergy Immunol
  2012;157:215-25. PMID: 22041891
- Valent P, Akin C, Bonadonna P, et al. *Proposed Diagnostic Algorithm for
  Patients with Suspected Mast Cell Activation Syndrome*. J Allergy Clin
  Immunol Pract 2019;7:1125-1133.e1. PMID: 30737190
- Akin C, Valent P, Metcalfe DD. *Mast cell activation syndrome: Proposed
  diagnostic criteria*. J Allergy Clin Immunol 2010;126:1099-104.e4.
  PMID: 21035176
- Afrin LB, Ackerley MB, Bluestein LS, et al. *Diagnosis of mast cell
  activation syndrome: a global "consensus-2"*. Diagnosis (Berl) 2020;8:137-152.
  PMID: 32324159

## Symptom burden score

Twenty symptoms, four in each of five organ systems, are each scored 0-3 for
severity. Frequency is recorded but not scored.

| Score | Severity |
| --- | --- |
| 0 | None |
| 1 | Mild |
| 2 | Moderate |
| 3 | Severe |

The score is the sum of the twenty, capped at 40. See
[`../spec/index.md`](../spec/index.md) §3 for unanswered symptoms.

### Dermatological symptoms (Step 3)
Flushing, urticaria, angioedema, pruritus.

### Gastrointestinal symptoms (Step 4)
Abdominal pain, nausea, diarrhoea, bloating.

### Cardiovascular symptoms (Step 5)
Tachycardia, hypotension, presyncope, syncope.

### Respiratory symptoms (Step 6)
Wheezing, dyspnoea, nasal congestion, throat tightening.

### Neurological symptoms (Step 7)
Headache, "brain fog", dizziness, fatigue.

## Category cut-points

- **0-10**: Minimal symptom burden
- **11-20**: Mild symptom burden
- **21-30**: Moderate symptom burden
- **31-40**: Severe symptom burden

These cut-points divide the range evenly. They are not published or validated, so a
category must not be read as a likelihood of MCAS or used to decide on tests or
treatment by itself.

## Trigger pattern analysis (Step 8)

Common triggers are recorded as a checklist:

- Heat, cold, friction, exercise.
- Foods (alcohol, aged cheese, fermented foods, scombroid fish, shellfish).
- Medications (NSAIDs, opioids, vancomycin, iodinated contrast,
  neuromuscular blocking agents).
- Stress, hormonal cycle.
- Hymenoptera venom (also screen for `KIT D816V` somatic mutation per
  Lyons JJ et al. *J Allergy Clin Immunol Pract* 2019).

## Laboratory results (Step 9)

The engine records but does not score:

- Baseline serum tryptase (ng/mL). Hereditary alpha-tryptasemia (HαT) is
  defined by baseline tryptase >8 ng/mL and confirmed by `TPSAB1`
  copy-number testing (Lyons JJ et al. *Nat Genet* 2016;48:1564-9.
  PMID: 27749843).
- Acute tryptase during symptomatic episode (must be ≥20% + 2 ng/mL above
  baseline per Valent 2012 to satisfy Consensus-1 criterion 2).
- 24h urine N-methylhistamine, 11β-prostaglandin F2α, leukotriene E4.
- Serum chromogranin A, plasma histamine.

## Flagged-issue triggers

The flags do not depend on the score:

- syncope and hypotension both moderate or severe: anaphylaxis risk (high);
- serum tryptase above 11.4 ng/mL (high);
- cardiovascular or respiratory symptoms that need urgent review (high);
- several gastrointestinal symptoms, or three or more organ systems (medium);
- symptoms of anaphylaxis risk without adrenaline prescribed (high);
- raised histamine or prostaglandin D2 (medium);
- unanswered symptom severities (medium).

## See also

- [clinical-guideline-alignment.md](clinical-guideline-alignment.md)
- [safety-case-notes.md](safety-case-notes.md)
- [references.md](references.md)
