// Genetic Assessment risk-rule definitions.
//
// Each rule has a weight that contributes to the overall risk score; the
// risk-grader fires rules based on the patient's responses.
//
// Risk Stratification:
//   0-2  = Low Risk
//   3-5  = Moderate Risk
//   6+   = High Risk
//
// Ported verbatim from the SvelteKit reference at
// `forms/genetic-assessment/front-end-form-with-svelte/src/lib/engine/risk-rules.ts`.

/**
 * @typedef {import('./types.js').RiskRuleDefinition} RiskRuleDefinition
 */

/** @type {RiskRuleDefinition[]} */
const riskRules = [
  {
    id: 'RISK-BIRTH-001',
    category: 'Personal History',
    description: 'Birth defects present',
    weight: 2
  },
  {
    id: 'RISK-DELAY-001',
    category: 'Personal History',
    description: 'Developmental delay identified',
    weight: 2
  },
  {
    id: 'RISK-INTEL-001',
    category: 'Personal History',
    description: 'Intellectual disability present',
    weight: 2
  },
  {
    id: 'RISK-ANOM-001',
    category: 'Personal History',
    description: 'Multiple congenital anomalies',
    weight: 3
  },
  {
    id: 'RISK-CHROMO-001',
    category: 'Personal History',
    description: 'Known chromosomal condition',
    weight: 3
  },
  {
    id: 'RISK-GENETIC-001',
    category: 'Personal History',
    description: 'Known genetic condition',
    weight: 3
  },
  {
    id: 'RISK-CANCER-001',
    category: 'Cancer History',
    description: 'Personal cancer history',
    weight: 2
  },
  {
    id: 'RISK-CANCER-002',
    category: 'Cancer History',
    description: 'Early onset cancer (before age 50)',
    weight: 3
  },
  {
    id: 'RISK-CANCER-003',
    category: 'Cancer History',
    description: 'Multiple primary cancers',
    weight: 3
  },
  {
    id: 'RISK-FAMILY-001',
    category: 'Family History',
    description: 'Multiple family members with cancer',
    weight: 2
  },
  {
    id: 'RISK-FAMILY-002',
    category: 'Family History',
    description: 'Family member deceased from genetic condition',
    weight: 2
  },
  {
    id: 'RISK-CVD-001',
    category: 'Cardiovascular Genetics',
    description: 'Familial hypercholesterolemia',
    weight: 2
  },
  {
    id: 'RISK-CVD-002',
    category: 'Cardiovascular Genetics',
    description: 'Cardiomyopathy in family',
    weight: 2
  },
  {
    id: 'RISK-CVD-003',
    category: 'Cardiovascular Genetics',
    description: 'Sudden cardiac death in family',
    weight: 3
  },
  {
    id: 'RISK-NEURO-001',
    category: 'Neurogenetics',
    description: 'Huntington disease in family',
    weight: 3
  },
  {
    id: 'RISK-NEURO-002',
    category: 'Neurogenetics',
    description: 'Early-onset Alzheimer disease in family',
    weight: 2
  },
  {
    id: 'RISK-NEURO-003',
    category: 'Neurogenetics',
    description: 'Muscular dystrophy in family',
    weight: 2
  },
  {
    id: 'RISK-REPRO-001',
    category: 'Reproductive Genetics',
    description: 'Recurrent miscarriages',
    weight: 2
  },
  {
    id: 'RISK-REPRO-002',
    category: 'Reproductive Genetics',
    description: 'Previous affected child',
    weight: 3
  },
  {
    id: 'RISK-CONSANG-001',
    category: 'Consanguinity',
    description: 'Consanguineous relationship',
    weight: 3
  },
  {
    id: 'RISK-ETHNIC-001',
    category: 'Ethnic Background',
    description: 'Ashkenazi Jewish heritage with relevant conditions',
    weight: 2
  },
  {
    id: 'RISK-VUS-001',
    category: 'Genetic Testing',
    description: 'Variant of uncertain significance identified',
    weight: 1
  },
  {
    id: 'RISK-CARRIER-001',
    category: 'Genetic Testing',
    description: 'Known carrier status',
    weight: 2
  }
];

/**
 * The answers still missing before the risk score is final, in words: every
 * question a rule reads. A relative counts as recorded once any field about them is
 * filled, so answering "deceased" is enough when nothing else is known.
 */
function missingRiskAnswers(d) {
  const missing = [];
  const need = (label, answer) => {
    if (answer === '' || answer === null) missing.push(label);
  };
  const p = d.personalMedicalHistory;
  need('birth defects', p.birthDefects);
  need('developmental delay', p.developmentalDelay);
  need('intellectual disability', p.intellectualDisability);
  need('multiple anomalies', p.multipleAnomalies);
  need('chromosomal condition', p.chromosomalCondition);
  need('known genetic condition', p.knownGeneticCondition);
  const c = d.cancerHistory;
  need('personal cancer history', c.personalCancerHistory);
  if (c.personalCancerHistory === 'yes') need('age at cancer diagnosis', c.ageAtDiagnosis);
  need('multiple primary cancers', c.multiplePrimaryCancers);
  const f = d.familyPedigree;
  const relatives = [
    ['maternal grandmother', f.maternalGrandmother],
    ['maternal grandfather', f.maternalGrandfather],
    ['paternal grandmother', f.paternalGrandmother],
    ['paternal grandfather', f.paternalGrandfather],
    ['mother', f.mother],
    ['father', f.father]
  ];
  for (const [label, relative] of relatives) {
    need(`family history of ${label}`, Object.values(relative).join('').trim());
  }
  const v = d.cardiovascularGenetics;
  need('familial hypercholesterolaemia', v.familialHypercholesterolemia);
  need('cardiomyopathy', v.cardiomyopathy);
  need('sudden cardiac death', v.suddenCardiacDeath);
  const n = d.neurogenetics;
  need('Huntington disease', n.huntington);
  need('early-onset Alzheimer disease', n.alzheimersEarly);
  need('muscular dystrophy', n.muscularDystrophy);
  const r = d.reproductiveGenetics;
  need('recurrent miscarriages', r.recurrentMiscarriages);
  need('previous affected child', r.previousAffectedChild);
  need('carrier status', r.carrierStatus);
  // The form asks about consanguinity twice; one answer is enough.
  need('consanguinity', r.consanguinity || d.ethnicBackground.consanguinity);
  need('Ashkenazi Jewish heritage', d.ethnicBackground.ashkenaziJewish);
  need(
    'variants of uncertain significance',
    d.geneticTestingHistory.variantsOfUncertainSignificance
  );
  return missing;
}

export { riskRules, missingRiskAnswers };
