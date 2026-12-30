import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const heart = d.heart || ({} as Partial<AssessmentData['heart']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(heart.history ?? '');
    if (!val) missingItems.push('History (suspicion for ACS)');
    else if (val === 'moderately-suspicious') {
      rawScore += 1;
      firedRules.push({
        id: 'R-HEART-H',
        instrument: 'heart-score',
        points: 1,
        band: '',
        category: 'history',
        description: 'Moderately suspicious history (+1).'
      });
    } else if (val === 'highly-suspicious') {
      rawScore += 2;
      firedRules.push({
        id: 'R-HEART-H',
        instrument: 'heart-score',
        points: 2,
        band: '',
        category: 'history',
        description: 'Highly suspicious ischaemic history (+2).'
      });
    }
  }
  {
    const val = String(heart.ecg ?? '');
    if (!val) missingItems.push('ECG findings');
    else if (val === 'nonspecific-repolarisation') {
      rawScore += 1;
      firedRules.push({
        id: 'R-HEART-E',
        instrument: 'heart-score',
        points: 1,
        band: '',
        category: 'ecg',
        description: 'Non-specific repolarization disturbance / LBBB / PM (+1).'
      });
    } else if (val === 'significant-st-deviation') {
      rawScore += 2;
      firedRules.push({
        id: 'R-HEART-E',
        instrument: 'heart-score',
        points: 2,
        band: '',
        category: 'ecg',
        description: 'Significant ST-segment deviation (+2).'
      });
    }
  }
  {
    const val = String(heart.ageBand ?? '');
    if (!val) missingItems.push('Age');
    else if (val === '45-to-64') {
      rawScore += 1;
      firedRules.push({
        id: 'R-HEART-A',
        instrument: 'heart-score',
        points: 1,
        band: '',
        category: 'age',
        description: 'Age 45\u201364 years (+1).'
      });
    } else if (val === '65-or-older') {
      rawScore += 2;
      firedRules.push({
        id: 'R-HEART-A',
        instrument: 'heart-score',
        points: 2,
        band: '',
        category: 'age',
        description: 'Age >=65 years (+2).'
      });
    }
  }
  {
    const val = String(heart.riskFactors ?? '');
    if (!val) missingItems.push('Cardiovascular risk factors');
    else if (val === 'one-to-two') {
      rawScore += 1;
      firedRules.push({
        id: 'R-HEART-R',
        instrument: 'heart-score',
        points: 1,
        band: '',
        category: 'risk-factors',
        description: '1\u20132 atherosclerotic risk factors (+1).'
      });
    } else if (val === 'three-or-atherosclerosis') {
      rawScore += 2;
      firedRules.push({
        id: 'R-HEART-R',
        instrument: 'heart-score',
        points: 2,
        band: '',
        category: 'risk-factors',
        description: '>=3 risk factors or known atherosclerotic disease (+2).'
      });
    }
  }
  {
    const val = String(heart.troponin ?? '');
    if (!val) missingItems.push('Initial troponin');
    else if (val === 'one-to-three-x-uln') {
      rawScore += 1;
      firedRules.push({
        id: 'R-HEART-T',
        instrument: 'heart-score',
        points: 1,
        band: '',
        category: 'troponin',
        description: 'Troponin 1\u20133x normal limit (+1).'
      });
    } else if (val === 'over-three-x-uln') {
      rawScore += 2;
      firedRules.push({
        id: 'R-HEART-T',
        instrument: 'heart-score',
        points: 2,
        band: '',
        category: 'troponin',
        description: 'Troponin >3x normal limit (+2).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
