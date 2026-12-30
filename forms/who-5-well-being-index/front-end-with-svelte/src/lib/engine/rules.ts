import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const who5 = d.who5 || ({} as Partial<AssessmentData['who5']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(who5.cheerfulGoodSpirits ?? '');
    if (!val) missingItems.push('1. I have felt cheerful and in good spirits');
    else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-WHO5-Q1',
        instrument: 'who-5',
        points: 5,
        band: '',
        category: 'wellbeing',
        description: '1. I have felt cheerful and in good spirits: 5 \u2014 All of the time (+5).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-WHO5-Q1',
        instrument: 'who-5',
        points: 4,
        band: '',
        category: 'wellbeing',
        description: '1. I have felt cheerful and in good spirits: 4 \u2014 Most of the time (+4).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-WHO5-Q1',
        instrument: 'who-5',
        points: 3,
        band: '',
        category: 'wellbeing',
        description:
          '1. I have felt cheerful and in good spirits: 3 \u2014 More than half of the time (+3).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-WHO5-Q1',
        instrument: 'who-5',
        points: 2,
        band: '',
        category: 'wellbeing',
        description:
          '1. I have felt cheerful and in good spirits: 2 \u2014 Less than half of the time (+2).'
      });
    } else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-WHO5-Q1',
        instrument: 'who-5',
        points: 1,
        band: '',
        category: 'wellbeing',
        description: '1. I have felt cheerful and in good spirits: 1 \u2014 Some of the time (+1).'
      });
    }
  }
  {
    const val = String(who5.calmRelaxed ?? '');
    if (!val) missingItems.push('2. I have felt calm and relaxed');
    else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-WHO5-Q2',
        instrument: 'who-5',
        points: 5,
        band: '',
        category: 'wellbeing',
        description: '2. I have felt calm and relaxed: 5 \u2014 All of the time (+5).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-WHO5-Q2',
        instrument: 'who-5',
        points: 4,
        band: '',
        category: 'wellbeing',
        description: '2. I have felt calm and relaxed: 4 \u2014 Most of the time (+4).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-WHO5-Q2',
        instrument: 'who-5',
        points: 3,
        band: '',
        category: 'wellbeing',
        description: '2. I have felt calm and relaxed: 3 \u2014 More than half of the time (+3).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-WHO5-Q2',
        instrument: 'who-5',
        points: 2,
        band: '',
        category: 'wellbeing',
        description: '2. I have felt calm and relaxed: 2 \u2014 Less than half of the time (+2).'
      });
    } else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-WHO5-Q2',
        instrument: 'who-5',
        points: 1,
        band: '',
        category: 'wellbeing',
        description: '2. I have felt calm and relaxed: 1 \u2014 Some of the time (+1).'
      });
    }
  }
  {
    const val = String(who5.activeVigorous ?? '');
    if (!val) missingItems.push('3. I have felt active and vigorous');
    else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-WHO5-Q3',
        instrument: 'who-5',
        points: 5,
        band: '',
        category: 'wellbeing',
        description: '3. I have felt active and vigorous: 5 \u2014 All of the time (+5).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-WHO5-Q3',
        instrument: 'who-5',
        points: 4,
        band: '',
        category: 'wellbeing',
        description: '3. I have felt active and vigorous: 4 \u2014 Most of the time (+4).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-WHO5-Q3',
        instrument: 'who-5',
        points: 3,
        band: '',
        category: 'wellbeing',
        description: '3. I have felt active and vigorous: 3 \u2014 More than half of the time (+3).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-WHO5-Q3',
        instrument: 'who-5',
        points: 2,
        band: '',
        category: 'wellbeing',
        description: '3. I have felt active and vigorous: 2 \u2014 Less than half of the time (+2).'
      });
    } else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-WHO5-Q3',
        instrument: 'who-5',
        points: 1,
        band: '',
        category: 'wellbeing',
        description: '3. I have felt active and vigorous: 1 \u2014 Some of the time (+1).'
      });
    }
  }
  {
    const val = String(who5.wokeFreshRested ?? '');
    if (!val) missingItems.push('4. I woke up feeling fresh and rested');
    else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-WHO5-Q4',
        instrument: 'who-5',
        points: 5,
        band: '',
        category: 'wellbeing',
        description: '4. I woke up feeling fresh and rested: 5 \u2014 All of the time (+5).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-WHO5-Q4',
        instrument: 'who-5',
        points: 4,
        band: '',
        category: 'wellbeing',
        description: '4. I woke up feeling fresh and rested: 4 \u2014 Most of the time (+4).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-WHO5-Q4',
        instrument: 'who-5',
        points: 3,
        band: '',
        category: 'wellbeing',
        description:
          '4. I woke up feeling fresh and rested: 3 \u2014 More than half of the time (+3).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-WHO5-Q4',
        instrument: 'who-5',
        points: 2,
        band: '',
        category: 'wellbeing',
        description:
          '4. I woke up feeling fresh and rested: 2 \u2014 Less than half of the time (+2).'
      });
    } else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-WHO5-Q4',
        instrument: 'who-5',
        points: 1,
        band: '',
        category: 'wellbeing',
        description: '4. I woke up feeling fresh and rested: 1 \u2014 Some of the time (+1).'
      });
    }
  }
  {
    const val = String(who5.dailyLifeInteresting ?? '');
    if (!val) missingItems.push('5. My daily life has been filled with things that interest me');
    else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-WHO5-Q5',
        instrument: 'who-5',
        points: 5,
        band: '',
        category: 'wellbeing',
        description:
          '5. My daily life has been filled with things that interest me: 5 \u2014 All of the time (+5).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-WHO5-Q5',
        instrument: 'who-5',
        points: 4,
        band: '',
        category: 'wellbeing',
        description:
          '5. My daily life has been filled with things that interest me: 4 \u2014 Most of the time (+4).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-WHO5-Q5',
        instrument: 'who-5',
        points: 3,
        band: '',
        category: 'wellbeing',
        description:
          '5. My daily life has been filled with things that interest me: 3 \u2014 More than half of the time (+3).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-WHO5-Q5',
        instrument: 'who-5',
        points: 2,
        band: '',
        category: 'wellbeing',
        description:
          '5. My daily life has been filled with things that interest me: 2 \u2014 Less than half of the time (+2).'
      });
    } else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-WHO5-Q5',
        instrument: 'who-5',
        points: 1,
        band: '',
        category: 'wellbeing',
        description:
          '5. My daily life has been filled with things that interest me: 1 \u2014 Some of the time (+1).'
      });
    }
  }
  const totalScore = ((raw) => raw * 4)(rawScore);
  return { rawScore, totalScore, firedRules, missingItems };
}
