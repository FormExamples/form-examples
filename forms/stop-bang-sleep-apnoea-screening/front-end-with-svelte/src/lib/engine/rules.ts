import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const sb = d.sb || ({} as Partial<AssessmentData['sb']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(sb.snoring ?? '');
    if (!val)
      missingItems.push(
        'S \u2014 Loud snoring (louder than talking or heard through closed doors)'
      );
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SB-S',
        instrument: 'stop-bang',
        points: 1,
        band: '',
        category: 'stop',
        description: 'Loud snoring (+1).'
      });
    }
  }
  {
    const val = String(sb.tired ?? '');
    if (!val) missingItems.push('T \u2014 Often feel tired, fatigued, or sleepy during daytime');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SB-T',
        instrument: 'stop-bang',
        points: 1,
        band: '',
        category: 'stop',
        description: 'Daytime tiredness/sleepiness (+1).'
      });
    }
  }
  {
    const val = String(sb.observedApnoea ?? '');
    if (!val)
      missingItems.push(
        'O \u2014 Anyone observed you stop breathing or choking/gasping during sleep'
      );
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SB-O',
        instrument: 'stop-bang',
        points: 1,
        band: '',
        category: 'stop',
        description: 'Observed apnoea/gasping during sleep (+1).'
      });
    }
  }
  {
    const val = String(sb.bloodPressure ?? '');
    if (!val) missingItems.push('P \u2014 Treated or being treated for high blood pressure');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SB-P',
        instrument: 'stop-bang',
        points: 1,
        band: '',
        category: 'stop',
        description: 'Hypertension (+1).'
      });
    }
  }
  {
    const val = String(sb.bmiOver35 ?? '');
    if (!val) missingItems.push('B \u2014 BMI more than 35 kg/m\u00b2');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SB-B',
        instrument: 'stop-bang',
        points: 1,
        band: '',
        category: 'bang',
        description: 'BMI > 35 kg/m\u00b2 (+1).'
      });
    }
  }
  {
    const val = String(sb.ageOver50 ?? '');
    if (!val) missingItems.push('A \u2014 Age older than 50 years');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SB-A',
        instrument: 'stop-bang',
        points: 1,
        band: '',
        category: 'bang',
        description: 'Age > 50 years (+1).'
      });
    }
  }
  {
    const val = String(sb.neckOver40 ?? '');
    if (!val) missingItems.push('N \u2014 Neck circumference > 40 cm (16 inches)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SB-N',
        instrument: 'stop-bang',
        points: 1,
        band: '',
        category: 'bang',
        description: 'Neck circumference > 40 cm (+1).'
      });
    }
  }
  {
    const val = String(sb.maleGender ?? '');
    if (!val) missingItems.push('G \u2014 Male sex');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SB-G',
        instrument: 'stop-bang',
        points: 1,
        band: '',
        category: 'bang',
        description: 'Male sex (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
