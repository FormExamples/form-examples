import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const cds = d.cds || ({} as Partial<AssessmentData['cds']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(cds.generalAppearance ?? '');
    if (!val) missingItems.push('General appearance');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-CDS-APP',
        instrument: 'paediatric-cds',
        points: 1,
        band: '',
        category: 'dehydration',
        description: 'Thirsty, restless, or lethargic but irritable when touched (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CDS-APP',
        instrument: 'paediatric-cds',
        points: 2,
        band: '',
        category: 'dehydration',
        description: 'Drowsy, limp, cold, sweaty, or comatose (+2).'
      });
    }
  }
  {
    const val = String(cds.eyes ?? '');
    if (!val) missingItems.push('Eyes');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-CDS-EYE',
        instrument: 'paediatric-cds',
        points: 1,
        band: '',
        category: 'dehydration',
        description: 'Slightly sunken eyes (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CDS-EYE',
        instrument: 'paediatric-cds',
        points: 2,
        band: '',
        category: 'dehydration',
        description: 'Very sunken eyes (+2).'
      });
    }
  }
  {
    const val = String(cds.mucousMembranes ?? '');
    if (!val) missingItems.push('Mucous membranes (tongue)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-CDS-MUC',
        instrument: 'paediatric-cds',
        points: 1,
        band: '',
        category: 'dehydration',
        description: 'Sticky mucous membranes (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CDS-MUC',
        instrument: 'paediatric-cds',
        points: 2,
        band: '',
        category: 'dehydration',
        description: 'Dry mucous membranes (+2).'
      });
    }
  }
  {
    const val = String(cds.tears ?? '');
    if (!val) missingItems.push('Tears');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-CDS-TEA',
        instrument: 'paediatric-cds',
        points: 1,
        band: '',
        category: 'dehydration',
        description: 'Decreased tears (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CDS-TEA',
        instrument: 'paediatric-cds',
        points: 2,
        band: '',
        category: 'dehydration',
        description: 'Absent tears (+2).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
