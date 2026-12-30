import type { AssessmentData, FiredRule } from './types.js';

// UK Mental Capacity Act 2005 two-stage decision-specific capacity rules.
export function evaluateMca(data: Partial<AssessmentData>) {
  const d = data || {};
  const dec = d.decision || ({} as Partial<AssessmentData['decision']>);
  const func = d.functional || ({} as Partial<AssessmentData['functional']>);
  const diag = d.diagnostic || ({} as Partial<AssessmentData['diagnostic']>);
  const bi = d.bestInterests || ({} as Partial<AssessmentData['bestInterests']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  if (!String(dec.specificDecision || '').trim()) missingItems.push('specific decision');
  if (!dec.practicableStepsTaken) missingItems.push('practicable steps taken');
  const abilities: [keyof AssessmentData['functional'], string][] = [
    ['canUnderstand', 'ability to understand relevant information'],
    ['canRetain', 'ability to retain information'],
    ['canUseOrWeigh', 'ability to use or weigh information'],
    ['canCommunicate', 'ability to communicate decision']
  ];
  let failedFunctional = 0;
  for (const [k, lbl] of abilities) {
    if (!func[k]) missingItems.push(lbl);
    else if (func[k] === 'no') {
      failedFunctional += 1;
      firedRules.push({
        id: `R-MCA-FUNC-${k.toUpperCase()}`,
        instrument: 'functional-test',
        points: 1,
        band: 'lacks-capacity',
        category: 'functional-inability',
        description: `Unable to demonstrate ${lbl} despite practicable support.`
      });
    }
  }
  if (!diag.impairmentPresent) missingItems.push('impairment or disturbance of mind/brain');
  else if (diag.impairmentPresent === 'yes') {
    firedRules.push({
      id: 'R-MCA-DIAG-01',
      instrument: 'diagnostic-test',
      points: 1,
      band: 'lacks-capacity',
      category: 'diagnostic-threshold',
      description: 'Impairment or disturbance in the functioning of the mind or brain identified.'
    });
  }
  if (failedFunctional > 0 && diag.impairmentPresent === 'yes') {
    if (!diag.causativeNexus) missingItems.push('causative nexus');
    else if (diag.causativeNexus === 'yes') {
      firedRules.push({
        id: 'R-MCA-NEXUS-01',
        instrument: 'causative-nexus',
        points: 2,
        band: 'lacks-capacity',
        category: 'causative-nexus',
        description:
          'Functional inability is caused by the identified impairment (MCA s.2(1) causative nexus met).'
      });
    }
  }
  return {
    failedFunctional,
    impairmentPresent: diag.impairmentPresent,
    causativeNexus: diag.causativeNexus,
    practicableStepsTaken: dec.practicableStepsTaken,
    bestInterestsConsidered: bi.bestInterestsConsidered,
    imcaRequired: bi.imcaRequired,
    validLpaOrAdrt: bi.validLpaOrAdrt,
    firedRules,
    missingItems
  };
}
