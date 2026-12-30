import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const fourTs = d.fourTs || ({} as Partial<AssessmentData['fourTs']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(fourTs.thrombocytopenia ?? '');
    if (!val) missingItems.push('Thrombocytopenia');
    else if (val === 'drop-over-50-nadir-20') {
      rawScore += 2;
      firedRules.push({
        id: 'R-4TS-T1',
        instrument: 'four-ts-score',
        points: 2,
        band: '',
        category: 'platelets',
        description: 'Platelet fall >50% and nadir >=20 x10^9/L (+2).'
      });
    } else if (val === 'drop-30-to-50-or-nadir-10-19') {
      rawScore += 1;
      firedRules.push({
        id: 'R-4TS-T1',
        instrument: 'four-ts-score',
        points: 1,
        band: '',
        category: 'platelets',
        description: 'Platelet fall 30\u201350% or nadir 10\u201319 x10^9/L (+1).'
      });
    }
  }
  {
    const val = String(fourTs.timing ?? '');
    if (!val) missingItems.push('Timing of platelet count fall');
    else if (val === 'days-5-to-10-or-prior-30d') {
      rawScore += 2;
      firedRules.push({
        id: 'R-4TS-T2',
        instrument: 'four-ts-score',
        points: 2,
        band: '',
        category: 'timing',
        description: 'Clear onset days 5\u201310 or <=1 day with heparin within 30 days (+2).'
      });
    } else if (val === 'consistent-unclear-or-after-10d') {
      rawScore += 1;
      firedRules.push({
        id: 'R-4TS-T2',
        instrument: 'four-ts-score',
        points: 1,
        band: '',
        category: 'timing',
        description:
          'Consistent with days 5\u201310 (unclear), onset >10 days, or <=1 day with exposure 30\u2013100 days ago (+1).'
      });
    }
  }
  {
    const val = String(fourTs.thrombosis ?? '');
    if (!val) missingItems.push('Thrombosis or other sequelae');
    else if (val === 'new-thrombosis-or-skin-necrosis') {
      rawScore += 2;
      firedRules.push({
        id: 'R-4TS-T3',
        instrument: 'four-ts-score',
        points: 2,
        band: '',
        category: 'thrombosis',
        description:
          'Confirmed new thrombosis, skin necrosis, or acute systemic reaction after IV heparin (+2).'
      });
    } else if (val === 'progressive-recurrent-or-suspected') {
      rawScore += 1;
      firedRules.push({
        id: 'R-4TS-T3',
        instrument: 'four-ts-score',
        points: 1,
        band: '',
        category: 'thrombosis',
        description:
          'Progressive/recurrent thrombosis, non-necrotizing skin lesions, or suspected thrombosis (+1).'
      });
    }
  }
  {
    const val = String(fourTs.otherCauses ?? '');
    if (!val) missingItems.push('Other causes for thrombocytopenia');
    else if (val === 'none-apparent') {
      rawScore += 2;
      firedRules.push({
        id: 'R-4TS-T4',
        instrument: 'four-ts-score',
        points: 2,
        band: '',
        category: 'differential',
        description: 'No other apparent cause for thrombocytopenia (+2).'
      });
    } else if (val === 'possible') {
      rawScore += 1;
      firedRules.push({
        id: 'R-4TS-T4',
        instrument: 'four-ts-score',
        points: 1,
        band: '',
        category: 'differential',
        description: 'Possible other cause present (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
