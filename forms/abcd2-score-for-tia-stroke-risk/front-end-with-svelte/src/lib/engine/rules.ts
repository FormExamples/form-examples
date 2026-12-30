import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const abcd2 = d.abcd2 || ({} as Partial<AssessmentData['abcd2']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(abcd2.age60OrOlder ?? '');
    if (!val) missingItems.push('Age >= 60 years');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ABCD2-A',
        instrument: 'abcd2-score',
        points: 1,
        band: '',
        category: 'age',
        description: 'Age >= 60 years (+1).'
      });
    }
  }
  {
    const val = String(abcd2.bpElevated ?? '');
    if (!val) missingItems.push('Blood pressure >= 140/90 mmHg');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ABCD2-B',
        instrument: 'abcd2-score',
        points: 1,
        band: '',
        category: 'blood-pressure',
        description: 'Initial systolic BP >= 140 or diastolic BP >= 90 mmHg (+1).'
      });
    }
  }
  {
    const val = String(abcd2.clinicalFeatures ?? '');
    if (!val) missingItems.push('Clinical features of TIA');
    else if (val === 'unilateral-weakness') {
      rawScore += 2;
      firedRules.push({
        id: 'R-ABCD2-C',
        instrument: 'abcd2-score',
        points: 2,
        band: '',
        category: 'clinical-features',
        description: 'Unilateral motor weakness (+2).'
      });
    } else if (val === 'speech-without-weakness') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ABCD2-C',
        instrument: 'abcd2-score',
        points: 1,
        band: '',
        category: 'clinical-features',
        description: 'Speech disturbance without weakness (+1).'
      });
    }
  }
  {
    const val = String(abcd2.symptomDuration ?? '');
    if (!val) missingItems.push('Duration of symptoms');
    else if (val === '60-min-or-more') {
      rawScore += 2;
      firedRules.push({
        id: 'R-ABCD2-D1',
        instrument: 'abcd2-score',
        points: 2,
        band: '',
        category: 'duration',
        description: 'Symptom duration >= 60 minutes (+2).'
      });
    } else if (val === '10-to-59-min') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ABCD2-D1',
        instrument: 'abcd2-score',
        points: 1,
        band: '',
        category: 'duration',
        description: 'Symptom duration 10\u201359 minutes (+1).'
      });
    }
  }
  {
    const val = String(abcd2.diabetesPresent ?? '');
    if (!val) missingItems.push('History of diabetes mellitus');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ABCD2-D2',
        instrument: 'abcd2-score',
        points: 1,
        band: '',
        category: 'comorbidity',
        description: 'Diabetes mellitus (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
