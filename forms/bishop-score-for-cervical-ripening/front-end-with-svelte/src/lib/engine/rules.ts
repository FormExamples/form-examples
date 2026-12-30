import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const bishop = d.bishop || ({} as Partial<AssessmentData['bishop']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(bishop.dilation ?? '');
    if (!val) missingItems.push('Cervical dilation');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-BISHOP-DILATI',
        instrument: 'bishop-score',
        points: 1,
        band: '',
        category: 'cervix',
        description: 'Cervical dilation: 1 \u2014 1\u20132 cm (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-BISHOP-DILATI',
        instrument: 'bishop-score',
        points: 2,
        band: '',
        category: 'cervix',
        description: 'Cervical dilation: 2 \u2014 3\u20134 cm (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-BISHOP-DILATI',
        instrument: 'bishop-score',
        points: 3,
        band: '',
        category: 'cervix',
        description: 'Cervical dilation: 3 \u2014 >=5 cm (+3).'
      });
    }
  }
  {
    const val = String(bishop.effacement ?? '');
    if (!val) missingItems.push('Cervical effacement');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-BISHOP-EFFACE',
        instrument: 'bishop-score',
        points: 1,
        band: '',
        category: 'cervix',
        description: 'Cervical effacement: 1 \u2014 40\u201350% (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-BISHOP-EFFACE',
        instrument: 'bishop-score',
        points: 2,
        band: '',
        category: 'cervix',
        description: 'Cervical effacement: 2 \u2014 60\u201370% (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-BISHOP-EFFACE',
        instrument: 'bishop-score',
        points: 3,
        band: '',
        category: 'cervix',
        description: 'Cervical effacement: 3 \u2014 >=80% (+3).'
      });
    }
  }
  {
    const val = String(bishop.station ?? '');
    if (!val) missingItems.push('Fetal station');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-BISHOP-STATIO',
        instrument: 'bishop-score',
        points: 1,
        band: '',
        category: 'cervix',
        description: 'Fetal station: 1 \u2014 -2 (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-BISHOP-STATIO',
        instrument: 'bishop-score',
        points: 2,
        band: '',
        category: 'cervix',
        description: 'Fetal station: 2 \u2014 -1 or 0 (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-BISHOP-STATIO',
        instrument: 'bishop-score',
        points: 3,
        band: '',
        category: 'cervix',
        description: 'Fetal station: 3 \u2014 +1 or +2 (+3).'
      });
    }
  }
  {
    const val = String(bishop.consistency ?? '');
    if (!val) missingItems.push('Cervical consistency');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-BISHOP-CONSIS',
        instrument: 'bishop-score',
        points: 1,
        band: '',
        category: 'cervix',
        description: 'Cervical consistency: 1 \u2014 Medium (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-BISHOP-CONSIS',
        instrument: 'bishop-score',
        points: 2,
        band: '',
        category: 'cervix',
        description: 'Cervical consistency: 2 \u2014 Soft (+2).'
      });
    }
  }
  {
    const val = String(bishop.position ?? '');
    if (!val) missingItems.push('Cervical position');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-BISHOP-POSITI',
        instrument: 'bishop-score',
        points: 1,
        band: '',
        category: 'cervix',
        description: 'Cervical position: 1 \u2014 Mid-position (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-BISHOP-POSITI',
        instrument: 'bishop-score',
        points: 2,
        band: '',
        category: 'cervix',
        description: 'Cervical position: 2 \u2014 Anterior (+2).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
