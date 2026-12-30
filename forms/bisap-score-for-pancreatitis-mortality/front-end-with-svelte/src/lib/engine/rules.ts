import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const bisap = d.bisap || ({} as Partial<AssessmentData['bisap']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(bisap.bunElevated ?? '');
    if (!val) missingItems.push('B \u2014 BUN > 25 mg/dL (Urea > 8.9 mmol/L)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-BISAP-B',
        instrument: 'bisap-score',
        points: 1,
        band: '',
        category: 'renal',
        description: 'BUN > 25 mg/dL / Urea > 8.9 mmol/L (+1).'
      });
    }
  }
  {
    const val = String(bisap.impairedMentalStatus ?? '');
    if (!val)
      missingItems.push('I \u2014 Impaired mental status (GCS < 15 / disorientation / lethargy)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-BISAP-I',
        instrument: 'bisap-score',
        points: 1,
        band: '',
        category: 'neurology',
        description: 'Impaired mental status / GCS < 15 (+1).'
      });
    }
  }
  {
    const val = String(bisap.sirsCriteriaMet ?? '');
    if (!val) missingItems.push('S \u2014 SIRS >= 2 criteria present');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-BISAP-S',
        instrument: 'bisap-score',
        points: 1,
        band: '',
        category: 'systemic-inflammation',
        description: 'SIRS >= 2 criteria present (+1).'
      });
    }
  }
  {
    const val = String(bisap.ageOver60 ?? '');
    if (!val) missingItems.push('A \u2014 Age > 60 years');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-BISAP-A',
        instrument: 'bisap-score',
        points: 1,
        band: '',
        category: 'age',
        description: 'Age > 60 years (+1).'
      });
    }
  }
  {
    const val = String(bisap.pleuralEffusion ?? '');
    if (!val) missingItems.push('P \u2014 Pleural effusion on imaging');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-BISAP-P',
        instrument: 'bisap-score',
        points: 1,
        band: '',
        category: 'imaging',
        description: 'Pleural effusion detected on chest radiograph or CT (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
