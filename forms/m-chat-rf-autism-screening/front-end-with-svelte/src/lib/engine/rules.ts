import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const partA = d.partA || ({} as Partial<AssessmentData['partA']>);
  const partB = d.partB || ({} as Partial<AssessmentData['partB']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(partA.q1FollowsPoint ?? '');
    if (!val) missingItems.push('1. Follows when you point at something across the room');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q01',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description:
          'At-risk response on 1. Follows when you point at something across the room (+1).'
      });
    }
  }
  {
    const val = String(partA.q2SuspectedDeaf ?? '');
    if (!val) missingItems.push('2. Ever wondered if child might be deaf (reverse-scored)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q02',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description:
          'At-risk response on 2. Ever wondered if child might be deaf (reverse-scored) (+1).'
      });
    }
  }
  {
    const val = String(partA.q3PretendPlay ?? '');
    if (!val) missingItems.push('3. Plays pretend or make-believe');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q03',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description: 'At-risk response on 3. Plays pretend or make-believe (+1).'
      });
    }
  }
  {
    const val = String(partA.q4ClimbsThings ?? '');
    if (!val) missingItems.push('4. Likes climbing on things');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q04',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description: 'At-risk response on 4. Likes climbing on things (+1).'
      });
    }
  }
  {
    const val = String(partA.q5UnusualFingerMovements ?? '');
    if (!val) missingItems.push('5. Makes unusual finger movements near eyes (reverse-scored)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q05',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description:
          'At-risk response on 5. Makes unusual finger movements near eyes (reverse-scored) (+1).'
      });
    }
  }
  {
    const val = String(partA.q6PointsToAsk ?? '');
    if (!val) missingItems.push('6. Points with one finger to ask for something');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q06',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description: 'At-risk response on 6. Points with one finger to ask for something (+1).'
      });
    }
  }
  {
    const val = String(partA.q7PointsToShow ?? '');
    if (!val) missingItems.push('7. Points with one finger to show something interesting');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q07',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description:
          'At-risk response on 7. Points with one finger to show something interesting (+1).'
      });
    }
  }
  {
    const val = String(partA.q8InterestInChildren ?? '');
    if (!val) missingItems.push('8. Interested in other children');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q08',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description: 'At-risk response on 8. Interested in other children (+1).'
      });
    }
  }
  {
    const val = String(partA.q9ShowsObjects ?? '');
    if (!val) missingItems.push('9. Shows you things by bringing or holding them up to share');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q09',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description:
          'At-risk response on 9. Shows you things by bringing or holding them up to share (+1).'
      });
    }
  }
  {
    const val = String(partA.q10RespondsToName ?? '');
    if (!val) missingItems.push('10. Responds when you call their name');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q10',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description: 'At-risk response on 10. Responds when you call their name (+1).'
      });
    }
  }
  {
    const val = String(partB.q11SmilesBack ?? '');
    if (!val) missingItems.push('11. Smiles back when you smile at them');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q11',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description: 'At-risk response on 11. Smiles back when you smile at them (+1).'
      });
    }
  }
  {
    const val = String(partB.q12UpsetByNoise ?? '');
    if (!val) missingItems.push('12. Gets upset by everyday noises (reverse-scored)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q12',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description: 'At-risk response on 12. Gets upset by everyday noises (reverse-scored) (+1).'
      });
    }
  }
  {
    const val = String(partB.q13Walks ?? '');
    if (!val) missingItems.push('13. Walks independently');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q13',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description: 'At-risk response on 13. Walks independently (+1).'
      });
    }
  }
  {
    const val = String(partB.q14EyeContact ?? '');
    if (!val) missingItems.push('14. Looks you in the eye when talking/playing/dressing');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q14',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description:
          'At-risk response on 14. Looks you in the eye when talking/playing/dressing (+1).'
      });
    }
  }
  {
    const val = String(partB.q15CopiesActions ?? '');
    if (!val) missingItems.push('15. Tries to copy what you do');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q15',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description: 'At-risk response on 15. Tries to copy what you do (+1).'
      });
    }
  }
  {
    const val = String(partB.q16LooksWhereYouLook ?? '');
    if (!val) missingItems.push('16. Turns head to look at what you are looking at');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q16',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description: 'At-risk response on 16. Turns head to look at what you are looking at (+1).'
      });
    }
  }
  {
    const val = String(partB.q17SeeksAttention ?? '');
    if (!val) missingItems.push('17. Tries to get you to watch them');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q17',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description: 'At-risk response on 17. Tries to get you to watch them (+1).'
      });
    }
  }
  {
    const val = String(partB.q18UnderstandsInstructions ?? '');
    if (!val) missingItems.push('18. Understands when you tell them to do something');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q18',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description: 'At-risk response on 18. Understands when you tell them to do something (+1).'
      });
    }
  }
  {
    const val = String(partB.q19ChecksFaceWhenNew ?? '');
    if (!val)
      missingItems.push('19. Looks at your face to check your reaction when something new happens');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q19',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description:
          'At-risk response on 19. Looks at your face to check your reaction when something new happens (+1).'
      });
    }
  }
  {
    const val = String(partB.q20LikesMovement ?? '');
    if (!val) missingItems.push('20. Likes movement activities (bouncing, swinging)');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MCHAT-Q20',
        instrument: 'm-chat-rf',
        points: 1,
        band: '',
        category: 'developmental-screen',
        description: 'At-risk response on 20. Likes movement activities (bouncing, swinging) (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
