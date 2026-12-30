import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const gds = d.gds || ({} as Partial<AssessmentData['gds']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(gds.q1Satisfied ?? '');
    if (!val) missingItems.push('1. Are you basically satisfied with your life?');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GDS-01',
        instrument: 'gds-15',
        points: 1,
        band: '',
        category: 'geriatric-mood',
        description: "1. Are you basically satisfied with your life?: 'No' (+1)."
      });
    }
  }
  {
    const val = String(gds.q2DroppedActivities ?? '');
    if (!val) missingItems.push('2. Have you dropped many of your activities and interests?');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GDS-02',
        instrument: 'gds-15',
        points: 1,
        band: '',
        category: 'geriatric-mood',
        description: "2. Have you dropped many of your activities and interests?: 'Yes' (+1)."
      });
    }
  }
  {
    const val = String(gds.q3LifeEmpty ?? '');
    if (!val) missingItems.push('3. Do you feel that your life is empty?');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GDS-03',
        instrument: 'gds-15',
        points: 1,
        band: '',
        category: 'geriatric-mood',
        description: "3. Do you feel that your life is empty?: 'Yes' (+1)."
      });
    }
  }
  {
    const val = String(gds.q4OftenBored ?? '');
    if (!val) missingItems.push('4. Do you often get bored?');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GDS-04',
        instrument: 'gds-15',
        points: 1,
        band: '',
        category: 'geriatric-mood',
        description: "4. Do you often get bored?: 'Yes' (+1)."
      });
    }
  }
  {
    const val = String(gds.q5GoodSpirits ?? '');
    if (!val) missingItems.push('5. Are you in good spirits most of the time?');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GDS-05',
        instrument: 'gds-15',
        points: 1,
        band: '',
        category: 'geriatric-mood',
        description: "5. Are you in good spirits most of the time?: 'No' (+1)."
      });
    }
  }
  {
    const val = String(gds.q6AfraidBad ?? '');
    if (!val) missingItems.push('6. Are you afraid that something bad is going to happen to you?');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GDS-06',
        instrument: 'gds-15',
        points: 1,
        band: '',
        category: 'geriatric-mood',
        description: "6. Are you afraid that something bad is going to happen to you?: 'Yes' (+1)."
      });
    }
  }
  {
    const val = String(gds.q7FeelHappy ?? '');
    if (!val) missingItems.push('7. Do you feel happy most of the time?');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GDS-07',
        instrument: 'gds-15',
        points: 1,
        band: '',
        category: 'geriatric-mood',
        description: "7. Do you feel happy most of the time?: 'No' (+1)."
      });
    }
  }
  {
    const val = String(gds.q8FeelHelpless ?? '');
    if (!val) missingItems.push('8. Do you often feel helpless?');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GDS-08',
        instrument: 'gds-15',
        points: 1,
        band: '',
        category: 'geriatric-mood',
        description: "8. Do you often feel helpless?: 'Yes' (+1)."
      });
    }
  }
  {
    const val = String(gds.q9StayHome ?? '');
    if (!val)
      missingItems.push(
        '9. Do you prefer to stay at home rather than going out and doing new things?'
      );
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GDS-09',
        instrument: 'gds-15',
        points: 1,
        band: '',
        category: 'geriatric-mood',
        description:
          "9. Do you prefer to stay at home rather than going out and doing new things?: 'Yes' (+1)."
      });
    }
  }
  {
    const val = String(gds.q10MemoryProblems ?? '');
    if (!val) missingItems.push('10. Do you feel you have more problems with memory than most?');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GDS-10',
        instrument: 'gds-15',
        points: 1,
        band: '',
        category: 'geriatric-mood',
        description: "10. Do you feel you have more problems with memory than most?: 'Yes' (+1)."
      });
    }
  }
  {
    const val = String(gds.q11WonderfulAlive ?? '');
    if (!val) missingItems.push('11. Do you think it is wonderful to be alive now?');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GDS-11',
        instrument: 'gds-15',
        points: 1,
        band: '',
        category: 'geriatric-mood',
        description: "11. Do you think it is wonderful to be alive now?: 'No' (+1)."
      });
    }
  }
  {
    const val = String(gds.q12FeelWorthless ?? '');
    if (!val) missingItems.push('12. Do you feel pretty worthless the way you are now?');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GDS-12',
        instrument: 'gds-15',
        points: 1,
        band: '',
        category: 'geriatric-mood',
        description: "12. Do you feel pretty worthless the way you are now?: 'Yes' (+1)."
      });
    }
  }
  {
    const val = String(gds.q13FullOfEnergy ?? '');
    if (!val) missingItems.push('13. Do you feel full of energy?');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GDS-13',
        instrument: 'gds-15',
        points: 1,
        band: '',
        category: 'geriatric-mood',
        description: "13. Do you feel full of energy?: 'No' (+1)."
      });
    }
  }
  {
    const val = String(gds.q14Hopeless ?? '');
    if (!val) missingItems.push('14. Do you feel that your situation is hopeless?');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GDS-14',
        instrument: 'gds-15',
        points: 1,
        band: '',
        category: 'geriatric-mood',
        description: "14. Do you feel that your situation is hopeless?: 'Yes' (+1)."
      });
    }
  }
  {
    const val = String(gds.q15OthersBetterOff ?? '');
    if (!val) missingItems.push('15. Do you think that most people are better off than you are?');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GDS-15',
        instrument: 'gds-15',
        points: 1,
        band: '',
        category: 'geriatric-mood',
        description: "15. Do you think that most people are better off than you are?: 'Yes' (+1)."
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
