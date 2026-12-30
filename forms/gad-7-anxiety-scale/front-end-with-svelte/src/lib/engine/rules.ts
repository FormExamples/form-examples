import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const gad = d.gad || ({} as Partial<AssessmentData['gad']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(gad.q1Nervous ?? '');
    if (!val) missingItems.push('1. Feeling nervous, anxious, or on edge');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GAD7-Q1',
        instrument: 'gad-7',
        points: 1,
        band: '',
        category: 'anxiety',
        description: '1. Feeling nervous, anxious, or on edge: 1 \u2014 Several days (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-GAD7-Q1',
        instrument: 'gad-7',
        points: 2,
        band: '',
        category: 'anxiety',
        description:
          '1. Feeling nervous, anxious, or on edge: 2 \u2014 More than half the days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-GAD7-Q1',
        instrument: 'gad-7',
        points: 3,
        band: '',
        category: 'anxiety',
        description: '1. Feeling nervous, anxious, or on edge: 3 \u2014 Nearly every day (+3).'
      });
    }
  }
  {
    const val = String(gad.q2UncontrollableWorry ?? '');
    if (!val) missingItems.push('2. Not being able to stop or control worrying');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GAD7-Q2',
        instrument: 'gad-7',
        points: 1,
        band: '',
        category: 'anxiety',
        description: '2. Not being able to stop or control worrying: 1 \u2014 Several days (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-GAD7-Q2',
        instrument: 'gad-7',
        points: 2,
        band: '',
        category: 'anxiety',
        description:
          '2. Not being able to stop or control worrying: 2 \u2014 More than half the days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-GAD7-Q2',
        instrument: 'gad-7',
        points: 3,
        band: '',
        category: 'anxiety',
        description:
          '2. Not being able to stop or control worrying: 3 \u2014 Nearly every day (+3).'
      });
    }
  }
  {
    const val = String(gad.q3ExcessiveWorry ?? '');
    if (!val) missingItems.push('3. Worrying too much about different things');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GAD7-Q3',
        instrument: 'gad-7',
        points: 1,
        band: '',
        category: 'anxiety',
        description: '3. Worrying too much about different things: 1 \u2014 Several days (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-GAD7-Q3',
        instrument: 'gad-7',
        points: 2,
        band: '',
        category: 'anxiety',
        description:
          '3. Worrying too much about different things: 2 \u2014 More than half the days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-GAD7-Q3',
        instrument: 'gad-7',
        points: 3,
        band: '',
        category: 'anxiety',
        description: '3. Worrying too much about different things: 3 \u2014 Nearly every day (+3).'
      });
    }
  }
  {
    const val = String(gad.q4TroubleRelaxing ?? '');
    if (!val) missingItems.push('4. Trouble relaxing');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GAD7-Q4',
        instrument: 'gad-7',
        points: 1,
        band: '',
        category: 'anxiety',
        description: '4. Trouble relaxing: 1 \u2014 Several days (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-GAD7-Q4',
        instrument: 'gad-7',
        points: 2,
        band: '',
        category: 'anxiety',
        description: '4. Trouble relaxing: 2 \u2014 More than half the days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-GAD7-Q4',
        instrument: 'gad-7',
        points: 3,
        band: '',
        category: 'anxiety',
        description: '4. Trouble relaxing: 3 \u2014 Nearly every day (+3).'
      });
    }
  }
  {
    const val = String(gad.q5Restless ?? '');
    if (!val) missingItems.push('5. Being so restless that it is hard to sit still');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GAD7-Q5',
        instrument: 'gad-7',
        points: 1,
        band: '',
        category: 'anxiety',
        description:
          '5. Being so restless that it is hard to sit still: 1 \u2014 Several days (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-GAD7-Q5',
        instrument: 'gad-7',
        points: 2,
        band: '',
        category: 'anxiety',
        description:
          '5. Being so restless that it is hard to sit still: 2 \u2014 More than half the days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-GAD7-Q5',
        instrument: 'gad-7',
        points: 3,
        band: '',
        category: 'anxiety',
        description:
          '5. Being so restless that it is hard to sit still: 3 \u2014 Nearly every day (+3).'
      });
    }
  }
  {
    const val = String(gad.q6Irritable ?? '');
    if (!val) missingItems.push('6. Becoming easily annoyed or irritable');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GAD7-Q6',
        instrument: 'gad-7',
        points: 1,
        band: '',
        category: 'anxiety',
        description: '6. Becoming easily annoyed or irritable: 1 \u2014 Several days (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-GAD7-Q6',
        instrument: 'gad-7',
        points: 2,
        band: '',
        category: 'anxiety',
        description:
          '6. Becoming easily annoyed or irritable: 2 \u2014 More than half the days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-GAD7-Q6',
        instrument: 'gad-7',
        points: 3,
        band: '',
        category: 'anxiety',
        description: '6. Becoming easily annoyed or irritable: 3 \u2014 Nearly every day (+3).'
      });
    }
  }
  {
    const val = String(gad.q7Afraid ?? '');
    if (!val) missingItems.push('7. Feeling afraid, as if something awful might happen');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GAD7-Q7',
        instrument: 'gad-7',
        points: 1,
        band: '',
        category: 'anxiety',
        description:
          '7. Feeling afraid, as if something awful might happen: 1 \u2014 Several days (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-GAD7-Q7',
        instrument: 'gad-7',
        points: 2,
        band: '',
        category: 'anxiety',
        description:
          '7. Feeling afraid, as if something awful might happen: 2 \u2014 More than half the days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-GAD7-Q7',
        instrument: 'gad-7',
        points: 3,
        band: '',
        category: 'anxiety',
        description:
          '7. Feeling afraid, as if something awful might happen: 3 \u2014 Nearly every day (+3).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
