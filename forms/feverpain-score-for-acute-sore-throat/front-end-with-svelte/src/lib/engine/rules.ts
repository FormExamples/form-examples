import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const fp = d.fp || ({} as Partial<AssessmentData['fp']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(fp.feverPast24h ?? '');
    if (!val) missingItems.push('F \u2014 Fever during previous 24 hours');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-FP-FEV',
        instrument: 'feverpain',
        points: 1,
        band: '',
        category: 'symptoms',
        description: 'Fever in past 24 hours (+1).'
      });
    }
  }
  {
    const val = String(fp.purulence ?? '');
    if (!val) missingItems.push('P \u2014 Purulence (pus on tonsils)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-FP-PUR',
        instrument: 'feverpain',
        points: 1,
        band: '',
        category: 'exam',
        description: 'Tonsillar purulence (+1).'
      });
    }
  }
  {
    const val = String(fp.attendRapidly ?? '');
    if (!val) missingItems.push('A \u2014 Attend rapidly (within 3 days of symptom onset)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-FP-ATT',
        instrument: 'feverpain',
        points: 1,
        band: '',
        category: 'history',
        description: 'Rapid presentation <= 3 days (+1).'
      });
    }
  }
  {
    const val = String(fp.inflamedTonsils ?? '');
    if (!val) missingItems.push('I \u2014 Severely Inflamed tonsils');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-FP-INF',
        instrument: 'feverpain',
        points: 1,
        band: '',
        category: 'exam',
        description: 'Severely inflamed tonsils (+1).'
      });
    }
  }
  {
    const val = String(fp.noCoughOrCoryza ?? '');
    if (!val) missingItems.push('N \u2014 No cough or coryza (absence of viral URTI symptoms)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-FP-NOC',
        instrument: 'feverpain',
        points: 1,
        band: '',
        category: 'symptoms',
        description: 'No cough or coryza (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
