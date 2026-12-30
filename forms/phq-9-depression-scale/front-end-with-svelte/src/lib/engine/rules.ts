import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const phq = d.phq || ({} as Partial<AssessmentData['phq']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(phq.q1Anhedonia ?? '');
    if (!val) missingItems.push('1. Little interest or pleasure in doing things');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-PHQ9-Q1',
        instrument: 'phq-9',
        points: 1,
        band: '',
        category: 'depression',
        description: '1. Little interest or pleasure in doing things: 1 \u2014 Several days (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-PHQ9-Q1',
        instrument: 'phq-9',
        points: 2,
        band: '',
        category: 'depression',
        description:
          '1. Little interest or pleasure in doing things: 2 \u2014 More than half the days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-PHQ9-Q1',
        instrument: 'phq-9',
        points: 3,
        band: '',
        category: 'depression',
        description:
          '1. Little interest or pleasure in doing things: 3 \u2014 Nearly every day (+3).'
      });
    }
  }
  {
    const val = String(phq.q2DepressedMood ?? '');
    if (!val) missingItems.push('2. Feeling down, depressed, or hopeless');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-PHQ9-Q2',
        instrument: 'phq-9',
        points: 1,
        band: '',
        category: 'depression',
        description: '2. Feeling down, depressed, or hopeless: 1 \u2014 Several days (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-PHQ9-Q2',
        instrument: 'phq-9',
        points: 2,
        band: '',
        category: 'depression',
        description:
          '2. Feeling down, depressed, or hopeless: 2 \u2014 More than half the days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-PHQ9-Q2',
        instrument: 'phq-9',
        points: 3,
        band: '',
        category: 'depression',
        description: '2. Feeling down, depressed, or hopeless: 3 \u2014 Nearly every day (+3).'
      });
    }
  }
  {
    const val = String(phq.q3Sleep ?? '');
    if (!val) missingItems.push('3. Trouble falling or staying asleep, or sleeping too much');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-PHQ9-Q3',
        instrument: 'phq-9',
        points: 1,
        band: '',
        category: 'depression',
        description:
          '3. Trouble falling or staying asleep, or sleeping too much: 1 \u2014 Several days (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-PHQ9-Q3',
        instrument: 'phq-9',
        points: 2,
        band: '',
        category: 'depression',
        description:
          '3. Trouble falling or staying asleep, or sleeping too much: 2 \u2014 More than half the days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-PHQ9-Q3',
        instrument: 'phq-9',
        points: 3,
        band: '',
        category: 'depression',
        description:
          '3. Trouble falling or staying asleep, or sleeping too much: 3 \u2014 Nearly every day (+3).'
      });
    }
  }
  {
    const val = String(phq.q4Fatigue ?? '');
    if (!val) missingItems.push('4. Feeling tired or having little energy');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-PHQ9-Q4',
        instrument: 'phq-9',
        points: 1,
        band: '',
        category: 'depression',
        description: '4. Feeling tired or having little energy: 1 \u2014 Several days (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-PHQ9-Q4',
        instrument: 'phq-9',
        points: 2,
        band: '',
        category: 'depression',
        description:
          '4. Feeling tired or having little energy: 2 \u2014 More than half the days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-PHQ9-Q4',
        instrument: 'phq-9',
        points: 3,
        band: '',
        category: 'depression',
        description: '4. Feeling tired or having little energy: 3 \u2014 Nearly every day (+3).'
      });
    }
  }
  {
    const val = String(phq.q5Appetite ?? '');
    if (!val) missingItems.push('5. Poor appetite or overeating');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-PHQ9-Q5',
        instrument: 'phq-9',
        points: 1,
        band: '',
        category: 'depression',
        description: '5. Poor appetite or overeating: 1 \u2014 Several days (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-PHQ9-Q5',
        instrument: 'phq-9',
        points: 2,
        band: '',
        category: 'depression',
        description: '5. Poor appetite or overeating: 2 \u2014 More than half the days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-PHQ9-Q5',
        instrument: 'phq-9',
        points: 3,
        band: '',
        category: 'depression',
        description: '5. Poor appetite or overeating: 3 \u2014 Nearly every day (+3).'
      });
    }
  }
  {
    const val = String(phq.q6Guilt ?? '');
    if (!val) missingItems.push('6. Feeling bad about yourself \u2014 or that you are a failure');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-PHQ9-Q6',
        instrument: 'phq-9',
        points: 1,
        band: '',
        category: 'depression',
        description:
          '6. Feeling bad about yourself \u2014 or that you are a failure: 1 \u2014 Several days (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-PHQ9-Q6',
        instrument: 'phq-9',
        points: 2,
        band: '',
        category: 'depression',
        description:
          '6. Feeling bad about yourself \u2014 or that you are a failure: 2 \u2014 More than half the days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-PHQ9-Q6',
        instrument: 'phq-9',
        points: 3,
        band: '',
        category: 'depression',
        description:
          '6. Feeling bad about yourself \u2014 or that you are a failure: 3 \u2014 Nearly every day (+3).'
      });
    }
  }
  {
    const val = String(phq.q7Concentration ?? '');
    if (!val) missingItems.push('7. Trouble concentrating on things (reading, watching TV)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-PHQ9-Q7',
        instrument: 'phq-9',
        points: 1,
        band: '',
        category: 'depression',
        description:
          '7. Trouble concentrating on things (reading, watching TV): 1 \u2014 Several days (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-PHQ9-Q7',
        instrument: 'phq-9',
        points: 2,
        band: '',
        category: 'depression',
        description:
          '7. Trouble concentrating on things (reading, watching TV): 2 \u2014 More than half the days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-PHQ9-Q7',
        instrument: 'phq-9',
        points: 3,
        band: '',
        category: 'depression',
        description:
          '7. Trouble concentrating on things (reading, watching TV): 3 \u2014 Nearly every day (+3).'
      });
    }
  }
  {
    const val = String(phq.q8Psychomotor ?? '');
    if (!val) missingItems.push('8. Moving/speaking slowly, or being fidgety/restless');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-PHQ9-Q8',
        instrument: 'phq-9',
        points: 1,
        band: '',
        category: 'depression',
        description:
          '8. Moving/speaking slowly, or being fidgety/restless: 1 \u2014 Several days (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-PHQ9-Q8',
        instrument: 'phq-9',
        points: 2,
        band: '',
        category: 'depression',
        description:
          '8. Moving/speaking slowly, or being fidgety/restless: 2 \u2014 More than half the days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-PHQ9-Q8',
        instrument: 'phq-9',
        points: 3,
        band: '',
        category: 'depression',
        description:
          '8. Moving/speaking slowly, or being fidgety/restless: 3 \u2014 Nearly every day (+3).'
      });
    }
  }
  {
    const val = String(phq.q9SelfHarm ?? '');
    if (!val)
      missingItems.push('9. Thoughts that you would be better off dead or of hurting yourself');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-PHQ9-Q9',
        instrument: 'phq-9',
        points: 1,
        band: '',
        category: 'depression',
        description:
          '9. Thoughts that you would be better off dead or of hurting yourself: 1 \u2014 Several days (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-PHQ9-Q9',
        instrument: 'phq-9',
        points: 2,
        band: '',
        category: 'depression',
        description:
          '9. Thoughts that you would be better off dead or of hurting yourself: 2 \u2014 More than half the days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-PHQ9-Q9',
        instrument: 'phq-9',
        points: 3,
        band: '',
        category: 'depression',
        description:
          '9. Thoughts that you would be better off dead or of hurting yourself: 3 \u2014 Nearly every day (+3).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
