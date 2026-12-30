import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const apfel = d.apfel || ({} as Partial<AssessmentData['apfel']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(apfel.femaleSex ?? '');
    if (!val) missingItems.push('Female sex');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-APFEL-SEX',
        instrument: 'apfel-ponv',
        points: 1,
        band: '',
        category: 'patient-factor',
        description: 'Female sex (+1).'
      });
    }
  }
  {
    const val = String(apfel.nonSmoker ?? '');
    if (!val) missingItems.push('Non-smoker');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-APFEL-SMOKE',
        instrument: 'apfel-ponv',
        points: 1,
        band: '',
        category: 'patient-factor',
        description: 'Non-smoker (+1).'
      });
    }
  }
  {
    const val = String(apfel.historyPonvOrMotionSickness ?? '');
    if (!val) missingItems.push('History of PONV or motion sickness');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-APFEL-HIST',
        instrument: 'apfel-ponv',
        points: 1,
        band: '',
        category: 'history',
        description: 'Prior PONV or motion sickness (+1).'
      });
    }
  }
  {
    const val = String(apfel.postopOpioidsExpected ?? '');
    if (!val) missingItems.push('Postoperative opioids anticipated');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-APFEL-OPIOID',
        instrument: 'apfel-ponv',
        points: 1,
        band: '',
        category: 'anaesthesia',
        description: 'Postoperative opioids anticipated (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
