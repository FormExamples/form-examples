import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const aud = d.aud || ({} as Partial<AssessmentData['aud']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(aud.q1Frequency ?? '');
    if (!val) missingItems.push('1. How often do you have a drink containing alcohol?');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-AUD-Q1F',
        instrument: 'who-audit',
        points: 1,
        band: '',
        category: 'alcohol',
        description:
          '1. How often do you have a drink containing alcohol?: 1 \u2014 Monthly or less (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-AUD-Q1F',
        instrument: 'who-audit',
        points: 2,
        band: '',
        category: 'alcohol',
        description:
          '1. How often do you have a drink containing alcohol?: 2 \u2014 2\u20134 times a month (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-AUD-Q1F',
        instrument: 'who-audit',
        points: 3,
        band: '',
        category: 'alcohol',
        description:
          '1. How often do you have a drink containing alcohol?: 3 \u2014 2\u20133 times a week (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-AUD-Q1F',
        instrument: 'who-audit',
        points: 4,
        band: '',
        category: 'alcohol',
        description:
          '1. How often do you have a drink containing alcohol?: 4 \u2014 4 or more times a week (+4).'
      });
    }
  }
  {
    const val = String(aud.q2TypicalUnits ?? '');
    if (!val) missingItems.push('2. How many standard drinks on a typical drinking day?');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-AUD-Q2T',
        instrument: 'who-audit',
        points: 1,
        band: '',
        category: 'alcohol',
        description: '2. How many standard drinks on a typical drinking day?: 1 \u2014 3 or 4 (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-AUD-Q2T',
        instrument: 'who-audit',
        points: 2,
        band: '',
        category: 'alcohol',
        description: '2. How many standard drinks on a typical drinking day?: 2 \u2014 5 or 6 (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-AUD-Q2T',
        instrument: 'who-audit',
        points: 3,
        band: '',
        category: 'alcohol',
        description: '2. How many standard drinks on a typical drinking day?: 3 \u2014 7 to 9 (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-AUD-Q2T',
        instrument: 'who-audit',
        points: 4,
        band: '',
        category: 'alcohol',
        description:
          '2. How many standard drinks on a typical drinking day?: 4 \u2014 10 or more (+4).'
      });
    }
  }
  {
    const val = String(aud.q3BingeFreq ?? '');
    if (!val) missingItems.push('3. How often have you had 6+ drinks on one occasion?');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-AUD-Q3B',
        instrument: 'who-audit',
        points: 1,
        band: '',
        category: 'alcohol',
        description:
          '3. How often have you had 6+ drinks on one occasion?: 1 \u2014 Less than monthly (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-AUD-Q3B',
        instrument: 'who-audit',
        points: 2,
        band: '',
        category: 'alcohol',
        description: '3. How often have you had 6+ drinks on one occasion?: 2 \u2014 Monthly (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-AUD-Q3B',
        instrument: 'who-audit',
        points: 3,
        band: '',
        category: 'alcohol',
        description: '3. How often have you had 6+ drinks on one occasion?: 3 \u2014 Weekly (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-AUD-Q3B',
        instrument: 'who-audit',
        points: 4,
        band: '',
        category: 'alcohol',
        description:
          '3. How often have you had 6+ drinks on one occasion?: 4 \u2014 Daily or almost daily (+4).'
      });
    }
  }
  {
    const val = String(aud.q4ImpairedControl ?? '');
    if (!val) missingItems.push('4. Unable to stop drinking once started (past year)?');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-AUD-Q4I',
        instrument: 'who-audit',
        points: 1,
        band: '',
        category: 'alcohol',
        description:
          '4. Unable to stop drinking once started (past year)?: 1 \u2014 Less than monthly (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-AUD-Q4I',
        instrument: 'who-audit',
        points: 2,
        band: '',
        category: 'alcohol',
        description: '4. Unable to stop drinking once started (past year)?: 2 \u2014 Monthly (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-AUD-Q4I',
        instrument: 'who-audit',
        points: 3,
        band: '',
        category: 'alcohol',
        description: '4. Unable to stop drinking once started (past year)?: 3 \u2014 Weekly (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-AUD-Q4I',
        instrument: 'who-audit',
        points: 4,
        band: '',
        category: 'alcohol',
        description:
          '4. Unable to stop drinking once started (past year)?: 4 \u2014 Daily or almost daily (+4).'
      });
    }
  }
  {
    const val = String(aud.q5FailedExpectations ?? '');
    if (!val) missingItems.push('5. Failed to do what was normally expected because of drinking?');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-AUD-Q5F',
        instrument: 'who-audit',
        points: 1,
        band: '',
        category: 'alcohol',
        description:
          '5. Failed to do what was normally expected because of drinking?: 1 \u2014 Less than monthly (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-AUD-Q5F',
        instrument: 'who-audit',
        points: 2,
        band: '',
        category: 'alcohol',
        description:
          '5. Failed to do what was normally expected because of drinking?: 2 \u2014 Monthly (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-AUD-Q5F',
        instrument: 'who-audit',
        points: 3,
        band: '',
        category: 'alcohol',
        description:
          '5. Failed to do what was normally expected because of drinking?: 3 \u2014 Weekly (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-AUD-Q5F',
        instrument: 'who-audit',
        points: 4,
        band: '',
        category: 'alcohol',
        description:
          '5. Failed to do what was normally expected because of drinking?: 4 \u2014 Daily or almost daily (+4).'
      });
    }
  }
  {
    const val = String(aud.q6MorningDrink ?? '');
    if (!val) missingItems.push('6. Needed a first drink in the morning to get going?');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-AUD-Q6M',
        instrument: 'who-audit',
        points: 1,
        band: '',
        category: 'alcohol',
        description:
          '6. Needed a first drink in the morning to get going?: 1 \u2014 Less than monthly (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-AUD-Q6M',
        instrument: 'who-audit',
        points: 2,
        band: '',
        category: 'alcohol',
        description: '6. Needed a first drink in the morning to get going?: 2 \u2014 Monthly (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-AUD-Q6M',
        instrument: 'who-audit',
        points: 3,
        band: '',
        category: 'alcohol',
        description: '6. Needed a first drink in the morning to get going?: 3 \u2014 Weekly (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-AUD-Q6M',
        instrument: 'who-audit',
        points: 4,
        band: '',
        category: 'alcohol',
        description:
          '6. Needed a first drink in the morning to get going?: 4 \u2014 Daily or almost daily (+4).'
      });
    }
  }
  {
    const val = String(aud.q7GuiltRemorse ?? '');
    if (!val) missingItems.push('7. Feeling of guilt or remorse after drinking?');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-AUD-Q7G',
        instrument: 'who-audit',
        points: 1,
        band: '',
        category: 'alcohol',
        description:
          '7. Feeling of guilt or remorse after drinking?: 1 \u2014 Less than monthly (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-AUD-Q7G',
        instrument: 'who-audit',
        points: 2,
        band: '',
        category: 'alcohol',
        description: '7. Feeling of guilt or remorse after drinking?: 2 \u2014 Monthly (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-AUD-Q7G',
        instrument: 'who-audit',
        points: 3,
        band: '',
        category: 'alcohol',
        description: '7. Feeling of guilt or remorse after drinking?: 3 \u2014 Weekly (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-AUD-Q7G',
        instrument: 'who-audit',
        points: 4,
        band: '',
        category: 'alcohol',
        description:
          '7. Feeling of guilt or remorse after drinking?: 4 \u2014 Daily or almost daily (+4).'
      });
    }
  }
  {
    const val = String(aud.q8Blackouts ?? '');
    if (!val) missingItems.push('8. Unable to remember what happened the night before?');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-AUD-Q8B',
        instrument: 'who-audit',
        points: 1,
        band: '',
        category: 'alcohol',
        description:
          '8. Unable to remember what happened the night before?: 1 \u2014 Less than monthly (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-AUD-Q8B',
        instrument: 'who-audit',
        points: 2,
        band: '',
        category: 'alcohol',
        description: '8. Unable to remember what happened the night before?: 2 \u2014 Monthly (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-AUD-Q8B',
        instrument: 'who-audit',
        points: 3,
        band: '',
        category: 'alcohol',
        description: '8. Unable to remember what happened the night before?: 3 \u2014 Weekly (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-AUD-Q8B',
        instrument: 'who-audit',
        points: 4,
        band: '',
        category: 'alcohol',
        description:
          '8. Unable to remember what happened the night before?: 4 \u2014 Daily or almost daily (+4).'
      });
    }
  }
  {
    const val = String(aud.q9AlcoholInjury ?? '');
    if (!val)
      missingItems.push('9. Have you or someone else been injured because of your drinking?');
    else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-AUD-Q9A',
        instrument: 'who-audit',
        points: 2,
        band: '',
        category: 'alcohol',
        description:
          '9. Have you or someone else been injured because of your drinking?: 2 \u2014 Yes, but not in the last year (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-AUD-Q9A',
        instrument: 'who-audit',
        points: 4,
        band: '',
        category: 'alcohol',
        description:
          '9. Have you or someone else been injured because of your drinking?: 4 \u2014 Yes, during the last year (+4).'
      });
    }
  }
  {
    const val = String(aud.q10OthersConcerned ?? '');
    if (!val)
      missingItems.push(
        '10. Has a relative, friend, or clinician been concerned about your drinking?'
      );
    else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-AUD-Q10',
        instrument: 'who-audit',
        points: 2,
        band: '',
        category: 'alcohol',
        description:
          '10. Has a relative, friend, or clinician been concerned about your drinking?: 2 \u2014 Yes, but not in the last year (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-AUD-Q10',
        instrument: 'who-audit',
        points: 4,
        band: '',
        category: 'alcohol',
        description:
          '10. Has a relative, friend, or clinician been concerned about your drinking?: 4 \u2014 Yes, during the last year (+4).'
      });
    }
  }
  const totalScore = rawScore;

  // WHO AUDIT manual (Babor et al. 2001): items 4-6 are the dependence items.
  // Give the next highest level of intervention for 2 or more on items 4-6, or
  // 4 on item 9 or item 10. A weekly or daily answer on items 4-6 implies the
  // presence or incipience of dependence.
  const dependence = [aud.q4ImpairedControl, aud.q5FailedExpectations, aud.q6MorningDrink].map(
    (v) => Number(v || 0)
  );
  const dependenceSum = dependence[0] + dependence[1] + dependence[2];
  const stepUp =
    dependenceSum >= 2 ||
    String(aud.q9AlcoholInjury ?? '') === '4' ||
    String(aud.q10OthersConcerned ?? '') === '4';
  const dependenceIndicated =
    totalScore >= 20 || dependenceSum >= 4 || dependence.some((v) => v >= 3);
  return { rawScore, totalScore, firedRules, missingItems, stepUp, dependenceIndicated };
}
