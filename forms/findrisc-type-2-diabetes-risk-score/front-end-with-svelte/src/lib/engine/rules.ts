import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const findrisc = d.findrisc || ({} as Partial<AssessmentData['findrisc']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(findrisc.ageBand ?? '');
    if (!val) missingItems.push('Age');
    else if (val === '45-54') {
      rawScore += 2;
      firedRules.push({
        id: 'R-FIN-AGE',
        instrument: 'findrisc',
        points: 2,
        band: '',
        category: 'demographics',
        description: 'Age 45\u201354 years (+2).'
      });
    } else if (val === '55-64') {
      rawScore += 3;
      firedRules.push({
        id: 'R-FIN-AGE',
        instrument: 'findrisc',
        points: 3,
        band: '',
        category: 'demographics',
        description: 'Age 55\u201364 years (+3).'
      });
    } else if (val === 'over-64') {
      rawScore += 4;
      firedRules.push({
        id: 'R-FIN-AGE',
        instrument: 'findrisc',
        points: 4,
        band: '',
        category: 'demographics',
        description: 'Age > 64 years (+4).'
      });
    }
  }
  {
    const val = String(findrisc.bmiBand ?? '');
    if (!val) missingItems.push('Body Mass Index (BMI)');
    else if (val === '25-30') {
      rawScore += 1;
      firedRules.push({
        id: 'R-FIN-BMI',
        instrument: 'findrisc',
        points: 1,
        band: '',
        category: 'anthropometry',
        description: 'BMI 25\u201330 kg/m2 (+1).'
      });
    } else if (val === 'over-30') {
      rawScore += 3;
      firedRules.push({
        id: 'R-FIN-BMI',
        instrument: 'findrisc',
        points: 3,
        band: '',
        category: 'anthropometry',
        description: 'BMI > 30 kg/m2 (+3).'
      });
    }
  }
  {
    const val = String(findrisc.waistBand ?? '');
    if (!val) missingItems.push('Waist circumference (sex-specific)');
    else if (val === 'moderate') {
      rawScore += 3;
      firedRules.push({
        id: 'R-FIN-WAIST',
        instrument: 'findrisc',
        points: 3,
        band: '',
        category: 'anthropometry',
        description: 'Elevated waist circumference (M 94\u2013102 cm / F 80\u201388 cm) (+3).'
      });
    } else if (val === 'high') {
      rawScore += 4;
      firedRules.push({
        id: 'R-FIN-WAIST',
        instrument: 'findrisc',
        points: 4,
        band: '',
        category: 'anthropometry',
        description: 'High waist circumference (M >102 cm / F >88 cm) (+4).'
      });
    }
  }
  {
    const val = String(findrisc.dailyActivity30Min ?? '');
    if (!val) missingItems.push('At least 30 minutes of daily physical activity');
    else if (val === 'no') {
      rawScore += 2;
      firedRules.push({
        id: 'R-FIN-ACT',
        instrument: 'findrisc',
        points: 2,
        band: '',
        category: 'lifestyle',
        description: 'Less than 30 min daily physical activity (+2).'
      });
    }
  }
  {
    const val = String(findrisc.dailyFruitVeg ?? '');
    if (!val) missingItems.push('Daily vegetables, fruit, or berries');
    else if (val === 'not-every-day') {
      rawScore += 1;
      firedRules.push({
        id: 'R-FIN-DIET',
        instrument: 'findrisc',
        points: 1,
        band: '',
        category: 'lifestyle',
        description: 'Does not eat vegetables/fruit daily (+1).'
      });
    }
  }
  {
    const val = String(findrisc.antihypertensiveMeds ?? '');
    if (!val) missingItems.push('Ever taken blood pressure medication regularly');
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-FIN-BP',
        instrument: 'findrisc',
        points: 2,
        band: '',
        category: 'history',
        description: 'Regular antihypertensive medication (+2).'
      });
    }
  }
  {
    const val = String(findrisc.historyHighGlucose ?? '');
    if (!val)
      missingItems.push('Ever found to have high blood glucose (check-up, illness, or pregnancy)');
    else if (val === 'yes') {
      rawScore += 5;
      firedRules.push({
        id: 'R-FIN-GLU',
        instrument: 'findrisc',
        points: 5,
        band: '',
        category: 'history',
        description: 'Prior hyperglycaemia / gestational diabetes (+5).'
      });
    }
  }
  {
    const val = String(findrisc.familyHistoryDiabetes ?? '');
    if (!val) missingItems.push('Family history of diabetes');
    else if (val === 'second-degree') {
      rawScore += 3;
      firedRules.push({
        id: 'R-FIN-FHX',
        instrument: 'findrisc',
        points: 3,
        band: '',
        category: 'genetics',
        description: 'Grandparent, aunt, uncle, or cousin with diabetes (+3).'
      });
    } else if (val === 'first-degree') {
      rawScore += 5;
      firedRules.push({
        id: 'R-FIN-FHX',
        instrument: 'findrisc',
        points: 5,
        band: '',
        category: 'genetics',
        description: 'Parent, sibling, or child with diabetes (+5).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
