import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const spesi = d.spesi || ({} as Partial<AssessmentData['spesi']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(spesi.ageOver80 ?? '');
    if (!val) missingItems.push('Age > 80 years');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SPESI-AGE',
        instrument: 'simplified-pesi',
        points: 1,
        band: '',
        category: 'demographics',
        description: 'Age > 80 years (+1).'
      });
    }
  }
  {
    const val = String(spesi.historyOfCancer ?? '');
    if (!val) missingItems.push('History of cancer');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SPESI-CANCER',
        instrument: 'simplified-pesi',
        points: 1,
        band: '',
        category: 'comorbidity',
        description: 'History of active or prior malignancy (+1).'
      });
    }
  }
  {
    const val = String(spesi.chronicCardiopulmonaryDisease ?? '');
    if (!val)
      missingItems.push('Chronic cardiopulmonary disease (heart failure or chronic lung disease)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SPESI-CARDIOPULM',
        instrument: 'simplified-pesi',
        points: 1,
        band: '',
        category: 'comorbidity',
        description: 'Chronic heart failure or chronic pulmonary disease (+1).'
      });
    }
  }
  {
    const val = String(spesi.heartRate110OrMore ?? '');
    if (!val) missingItems.push('Heart rate >= 110 beats/min');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SPESI-HR',
        instrument: 'simplified-pesi',
        points: 1,
        band: '',
        category: 'haemodynamics',
        description: 'Heart rate >= 110 bpm (+1).'
      });
    }
  }
  {
    const val = String(spesi.systolicBpUnder100 ?? '');
    if (!val) missingItems.push('Systolic blood pressure < 100 mmHg');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SPESI-SBP',
        instrument: 'simplified-pesi',
        points: 1,
        band: '',
        category: 'haemodynamics',
        description: 'Systolic BP < 100 mmHg (+1).'
      });
    }
  }
  {
    const val = String(spesi.spo2Under90 ?? '');
    if (!val) missingItems.push('Arterial oxygen saturation < 90%');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SPESI-SPO2',
        instrument: 'simplified-pesi',
        points: 1,
        band: '',
        category: 'oxygenation',
        description: 'Oxygen saturation < 90% (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
