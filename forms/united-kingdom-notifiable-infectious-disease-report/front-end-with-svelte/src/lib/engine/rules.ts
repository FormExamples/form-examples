import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const noids = d.noids || ({} as Partial<AssessmentData['noids']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(noids.diseaseUrgency ?? '');
    if (!val)
      missingItems.push(
        'Suspected notifiable infectious disease category (Health Protection Regulations 2010)'
      );
    else if (val === 'routine-3-day') {
      rawScore += 2;
      firedRules.push({
        id: 'R-NOIDS-DIS',
        instrument: 'ukhsa-noids',
        points: 2,
        band: '',
        category: 'disease',
        description:
          'Routine notifiable disease (e.g. mumps, scarlet fever, TB, malaria, whooping cough) \u2014 notify UKHSA within 3 days (+2).'
      });
    } else if (val === 'urgent-phone') {
      rawScore += 5;
      firedRules.push({
        id: 'R-NOIDS-DIS',
        instrument: 'ukhsa-noids',
        points: 5,
        band: '',
        category: 'disease',
        description:
          'URGENT notifiable disease (e.g. measles, meningococcal disease, meningitis, polio, VHF, cholera, diphtheria, food poisoning outbreak) \u2014 telephone UKHSA HPT immediately (+5).'
      });
    }
  }
  {
    const val = String(noids.highRiskSetting ?? '');
    if (!val)
      missingItems.push(
        'Patient works/attends high-risk transmission setting (food handler, healthcare, nursery/school, care home, prison)'
      );
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-NOIDS-SET',
        instrument: 'ukhsa-noids',
        points: 2,
        band: '',
        category: 'outbreak-risk',
        description:
          'High-risk institutional/food-handler setting \u2014 urgent exclusion & contact tracing (+2).'
      });
    }
  }
  {
    const val = String(noids.isolationImplemented ?? '');
    if (!val)
      missingItems.push('Appropriate infection-control isolation & PPE measures implemented');
    else if (val === 'no') {
      rawScore += 2;
      firedRules.push({
        id: 'R-NOIDS-ISO',
        instrument: 'ukhsa-noids',
        points: 2,
        band: '',
        category: 'ipc',
        description: 'Infection-control isolation/PPE not yet implemented (+2).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
