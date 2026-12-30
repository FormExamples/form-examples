import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const ipss = d.ipss || ({} as Partial<AssessmentData['ipss']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(ipss.q1IncompleteEmptying ?? '');
    if (!val) missingItems.push('1. Incomplete emptying sensation');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-IPSS-Q1',
        instrument: 'ipss',
        points: 1,
        band: '',
        category: 'luts',
        description: '1. Incomplete emptying sensation: 1 \u2014 Less than 1 in 5 times (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-IPSS-Q1',
        instrument: 'ipss',
        points: 2,
        band: '',
        category: 'luts',
        description: '1. Incomplete emptying sensation: 2 \u2014 Less than half the time (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-IPSS-Q1',
        instrument: 'ipss',
        points: 3,
        band: '',
        category: 'luts',
        description: '1. Incomplete emptying sensation: 3 \u2014 About half the time (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-IPSS-Q1',
        instrument: 'ipss',
        points: 4,
        band: '',
        category: 'luts',
        description: '1. Incomplete emptying sensation: 4 \u2014 More than half the time (+4).'
      });
    } else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-IPSS-Q1',
        instrument: 'ipss',
        points: 5,
        band: '',
        category: 'luts',
        description: '1. Incomplete emptying sensation: 5 \u2014 Almost always (+5).'
      });
    }
  }
  {
    const val = String(ipss.q2Frequency ?? '');
    if (!val) missingItems.push('2. Frequency (urinating again within 2 hours)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-IPSS-Q2',
        instrument: 'ipss',
        points: 1,
        band: '',
        category: 'luts',
        description:
          '2. Frequency (urinating again within 2 hours): 1 \u2014 Less than 1 in 5 times (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-IPSS-Q2',
        instrument: 'ipss',
        points: 2,
        band: '',
        category: 'luts',
        description:
          '2. Frequency (urinating again within 2 hours): 2 \u2014 Less than half the time (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-IPSS-Q2',
        instrument: 'ipss',
        points: 3,
        band: '',
        category: 'luts',
        description:
          '2. Frequency (urinating again within 2 hours): 3 \u2014 About half the time (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-IPSS-Q2',
        instrument: 'ipss',
        points: 4,
        band: '',
        category: 'luts',
        description:
          '2. Frequency (urinating again within 2 hours): 4 \u2014 More than half the time (+4).'
      });
    } else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-IPSS-Q2',
        instrument: 'ipss',
        points: 5,
        band: '',
        category: 'luts',
        description: '2. Frequency (urinating again within 2 hours): 5 \u2014 Almost always (+5).'
      });
    }
  }
  {
    const val = String(ipss.q3Intermittency ?? '');
    if (!val) missingItems.push('3. Intermittency (stopping and starting)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-IPSS-Q3',
        instrument: 'ipss',
        points: 1,
        band: '',
        category: 'luts',
        description:
          '3. Intermittency (stopping and starting): 1 \u2014 Less than 1 in 5 times (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-IPSS-Q3',
        instrument: 'ipss',
        points: 2,
        band: '',
        category: 'luts',
        description:
          '3. Intermittency (stopping and starting): 2 \u2014 Less than half the time (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-IPSS-Q3',
        instrument: 'ipss',
        points: 3,
        band: '',
        category: 'luts',
        description: '3. Intermittency (stopping and starting): 3 \u2014 About half the time (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-IPSS-Q3',
        instrument: 'ipss',
        points: 4,
        band: '',
        category: 'luts',
        description:
          '3. Intermittency (stopping and starting): 4 \u2014 More than half the time (+4).'
      });
    } else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-IPSS-Q3',
        instrument: 'ipss',
        points: 5,
        band: '',
        category: 'luts',
        description: '3. Intermittency (stopping and starting): 5 \u2014 Almost always (+5).'
      });
    }
  }
  {
    const val = String(ipss.q4Urgency ?? '');
    if (!val) missingItems.push('4. Urgency (difficulty postponing urination)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-IPSS-Q4',
        instrument: 'ipss',
        points: 1,
        band: '',
        category: 'luts',
        description:
          '4. Urgency (difficulty postponing urination): 1 \u2014 Less than 1 in 5 times (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-IPSS-Q4',
        instrument: 'ipss',
        points: 2,
        band: '',
        category: 'luts',
        description:
          '4. Urgency (difficulty postponing urination): 2 \u2014 Less than half the time (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-IPSS-Q4',
        instrument: 'ipss',
        points: 3,
        band: '',
        category: 'luts',
        description:
          '4. Urgency (difficulty postponing urination): 3 \u2014 About half the time (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-IPSS-Q4',
        instrument: 'ipss',
        points: 4,
        band: '',
        category: 'luts',
        description:
          '4. Urgency (difficulty postponing urination): 4 \u2014 More than half the time (+4).'
      });
    } else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-IPSS-Q4',
        instrument: 'ipss',
        points: 5,
        band: '',
        category: 'luts',
        description: '4. Urgency (difficulty postponing urination): 5 \u2014 Almost always (+5).'
      });
    }
  }
  {
    const val = String(ipss.q5WeakStream ?? '');
    if (!val) missingItems.push('5. Weak urinary stream');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-IPSS-Q5',
        instrument: 'ipss',
        points: 1,
        band: '',
        category: 'luts',
        description: '5. Weak urinary stream: 1 \u2014 Less than 1 in 5 times (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-IPSS-Q5',
        instrument: 'ipss',
        points: 2,
        band: '',
        category: 'luts',
        description: '5. Weak urinary stream: 2 \u2014 Less than half the time (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-IPSS-Q5',
        instrument: 'ipss',
        points: 3,
        band: '',
        category: 'luts',
        description: '5. Weak urinary stream: 3 \u2014 About half the time (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-IPSS-Q5',
        instrument: 'ipss',
        points: 4,
        band: '',
        category: 'luts',
        description: '5. Weak urinary stream: 4 \u2014 More than half the time (+4).'
      });
    } else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-IPSS-Q5',
        instrument: 'ipss',
        points: 5,
        band: '',
        category: 'luts',
        description: '5. Weak urinary stream: 5 \u2014 Almost always (+5).'
      });
    }
  }
  {
    const val = String(ipss.q6Straining ?? '');
    if (!val) missingItems.push('6. Straining to begin urination');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-IPSS-Q6',
        instrument: 'ipss',
        points: 1,
        band: '',
        category: 'luts',
        description: '6. Straining to begin urination: 1 \u2014 Less than 1 in 5 times (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-IPSS-Q6',
        instrument: 'ipss',
        points: 2,
        band: '',
        category: 'luts',
        description: '6. Straining to begin urination: 2 \u2014 Less than half the time (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-IPSS-Q6',
        instrument: 'ipss',
        points: 3,
        band: '',
        category: 'luts',
        description: '6. Straining to begin urination: 3 \u2014 About half the time (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-IPSS-Q6',
        instrument: 'ipss',
        points: 4,
        band: '',
        category: 'luts',
        description: '6. Straining to begin urination: 4 \u2014 More than half the time (+4).'
      });
    } else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-IPSS-Q6',
        instrument: 'ipss',
        points: 5,
        band: '',
        category: 'luts',
        description: '6. Straining to begin urination: 5 \u2014 Almost always (+5).'
      });
    }
  }
  {
    const val = String(ipss.q7Nocturia ?? '');
    if (!val) missingItems.push('7. Nocturia (times up per night to urinate)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-IPSS-Q7',
        instrument: 'ipss',
        points: 1,
        band: '',
        category: 'luts',
        description: '7. Nocturia (times up per night to urinate): 1 \u2014 1 time (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-IPSS-Q7',
        instrument: 'ipss',
        points: 2,
        band: '',
        category: 'luts',
        description: '7. Nocturia (times up per night to urinate): 2 \u2014 2 times (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-IPSS-Q7',
        instrument: 'ipss',
        points: 3,
        band: '',
        category: 'luts',
        description: '7. Nocturia (times up per night to urinate): 3 \u2014 3 times (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-IPSS-Q7',
        instrument: 'ipss',
        points: 4,
        band: '',
        category: 'luts',
        description: '7. Nocturia (times up per night to urinate): 4 \u2014 4 times (+4).'
      });
    } else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-IPSS-Q7',
        instrument: 'ipss',
        points: 5,
        band: '',
        category: 'luts',
        description: '7. Nocturia (times up per night to urinate): 5 \u2014 5 or more times (+5).'
      });
    }
  }
  {
    const val = String(ipss.q8QualityOfLife ?? '');
    if (!val)
      missingItems.push('8. Quality of life if urinary condition stayed the same (0\u20136)');
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
