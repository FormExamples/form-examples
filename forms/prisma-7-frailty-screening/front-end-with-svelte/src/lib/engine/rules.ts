import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const p7 = d.p7 || ({} as Partial<AssessmentData['p7']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(p7.ageOver85 ?? '');
    if (!val) missingItems.push('1. Are you older than 85 years?');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-P7-Q1',
        instrument: 'prisma-7',
        points: 1,
        band: '',
        category: 'frailty',
        description: 'Age > 85 years (+1).'
      });
    }
  }
  {
    const val = String(p7.maleSex ?? '');
    if (!val) missingItems.push('2. Are you male?');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-P7-Q2',
        instrument: 'prisma-7',
        points: 1,
        band: '',
        category: 'frailty',
        description: 'Male sex (+1).'
      });
    }
  }
  {
    const val = String(p7.healthLimitsActivities ?? '');
    if (!val)
      missingItems.push(
        '3. In general, do you have any health problems that require you to limit your activities?'
      );
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-P7-Q3',
        instrument: 'prisma-7',
        points: 1,
        band: '',
        category: 'frailty',
        description: 'Health problems limiting activities (+1).'
      });
    }
  }
  {
    const val = String(p7.needRegularHelp ?? '');
    if (!val) missingItems.push('4. Do you need someone to help you on a regular basis?');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-P7-Q4',
        instrument: 'prisma-7',
        points: 1,
        band: '',
        category: 'frailty',
        description: 'Requires regular assistance (+1).'
      });
    }
  }
  {
    const val = String(p7.healthRequiresStayingHome ?? '');
    if (!val)
      missingItems.push(
        '5. In general, do you have any health problems that require you to stay at home?'
      );
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-P7-Q5',
        instrument: 'prisma-7',
        points: 1,
        band: '',
        category: 'frailty',
        description: 'Health problems requiring staying at home (+1).'
      });
    }
  }
  {
    const val = String(p7.canCountOnSomeone ?? '');
    if (!val)
      missingItems.push(
        '6. In case of need, can you count on someone close to you? (No = +1 vulnerability)'
      );
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-P7-Q6',
        instrument: 'prisma-7',
        points: 1,
        band: '',
        category: 'social-support',
        description: 'Lacks close support person in case of need (+1).'
      });
    }
  }
  {
    const val = String(p7.usesMobilityAid ?? '');
    if (!val)
      missingItems.push('7. Do you regularly use a stick, walker, or wheelchair to move about?');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-P7-Q7',
        instrument: 'prisma-7',
        points: 1,
        band: '',
        category: 'mobility',
        description: 'Regularly uses stick, walker, or wheelchair (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
