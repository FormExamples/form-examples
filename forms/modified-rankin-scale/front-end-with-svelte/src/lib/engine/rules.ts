import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const mrs = d.mrs || ({} as Partial<AssessmentData['mrs']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(mrs.mrsGrade ?? '');
    if (!val) missingItems.push('Modified Rankin Scale (mRS) Grade (0\u20136)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MRS-GRADE',
        instrument: 'modified-rankin-scale',
        points: 1,
        band: '',
        category: 'disability',
        description: 'mRS 1 \u2014 No significant disability despite symptoms (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-MRS-GRADE',
        instrument: 'modified-rankin-scale',
        points: 2,
        band: '',
        category: 'disability',
        description:
          'mRS 2 \u2014 Slight disability; able to look after own affairs without assistance (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-MRS-GRADE',
        instrument: 'modified-rankin-scale',
        points: 3,
        band: '',
        category: 'disability',
        description:
          'mRS 3 \u2014 Moderate disability; requires some help but able to walk without assistance (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-MRS-GRADE',
        instrument: 'modified-rankin-scale',
        points: 4,
        band: '',
        category: 'disability',
        description:
          'mRS 4 \u2014 Moderately severe disability; unable to walk or attend bodily needs without assistance (+4).'
      });
    } else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-MRS-GRADE',
        instrument: 'modified-rankin-scale',
        points: 5,
        band: '',
        category: 'disability',
        description:
          'mRS 5 \u2014 Severe disability; bedridden, incontinent, requires constant nursing care (+5).'
      });
    } else if (val === '6') {
      rawScore += 6;
      firedRules.push({
        id: 'R-MRS-GRADE',
        instrument: 'modified-rankin-scale',
        points: 6,
        band: '',
        category: 'disability',
        description: 'mRS 6 \u2014 Dead (+6).'
      });
    }
  }
  {
    const val = String(mrs.assessmentTimepoint ?? '');
    if (!val) missingItems.push('Assessment timepoint');
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
