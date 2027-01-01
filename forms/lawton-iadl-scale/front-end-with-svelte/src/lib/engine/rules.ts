import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const iadl = d.iadl || ({} as Partial<AssessmentData['iadl']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(iadl.telephone ?? '');
    if (!val) missingItems.push('1. Ability to use telephone');
    else if (val === 'independent' || val === 'assisted') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LAWTON-01',
        instrument: 'lawton-iadl',
        points: 1,
        band: '',
        category: 'iadl',
        description: `1. Ability to use telephone: ${val === 'assisted' ? 'some help' : 'independent'} (+1).`
      });
    }
  }
  {
    const val = String(iadl.shopping ?? '');
    if (!val) missingItems.push('2. Shopping');
    else if (val === 'independent') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LAWTON-02',
        instrument: 'lawton-iadl',
        points: 1,
        band: '',
        category: 'iadl',
        description: '2. Shopping: independent (+1).'
      });
    }
  }
  {
    const val = String(iadl.foodPreparation ?? '');
    if (!val) missingItems.push('3. Food preparation');
    else if (val === 'independent') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LAWTON-03',
        instrument: 'lawton-iadl',
        points: 1,
        band: '',
        category: 'iadl',
        description: '3. Food preparation: independent (+1).'
      });
    }
  }
  {
    const val = String(iadl.housekeeping ?? '');
    if (!val) missingItems.push('4. Housekeeping');
    else if (val === 'independent' || val === 'assisted') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LAWTON-04',
        instrument: 'lawton-iadl',
        points: 1,
        band: '',
        category: 'iadl',
        description: `4. Housekeeping: ${val === 'assisted' ? 'some help' : 'independent'} (+1).`
      });
    }
  }
  {
    const val = String(iadl.laundry ?? '');
    if (!val) missingItems.push('5. Laundry');
    else if (val === 'independent' || val === 'assisted') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LAWTON-05',
        instrument: 'lawton-iadl',
        points: 1,
        band: '',
        category: 'iadl',
        description: `5. Laundry: ${val === 'assisted' ? 'some help' : 'independent'} (+1).`
      });
    }
  }
  {
    const val = String(iadl.transportation ?? '');
    if (!val) missingItems.push('6. Mode of transportation');
    else if (val === 'independent' || val === 'assisted') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LAWTON-06',
        instrument: 'lawton-iadl',
        points: 1,
        band: '',
        category: 'iadl',
        description: `6. Mode of transportation: ${val === 'assisted' ? 'some help' : 'independent'} (+1).`
      });
    }
  }
  {
    const val = String(iadl.medications ?? '');
    if (!val) missingItems.push('7. Responsibility for own medications');
    else if (val === 'independent') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LAWTON-07',
        instrument: 'lawton-iadl',
        points: 1,
        band: '',
        category: 'iadl',
        description: '7. Responsibility for own medications: independent (+1).'
      });
    }
  }
  {
    const val = String(iadl.finances ?? '');
    if (!val) missingItems.push('8. Ability to handle finances');
    else if (val === 'independent' || val === 'assisted') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LAWTON-08',
        instrument: 'lawton-iadl',
        points: 1,
        band: '',
        category: 'iadl',
        description: `8. Ability to handle finances: ${val === 'assisted' ? 'some help' : 'independent'} (+1).`
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
