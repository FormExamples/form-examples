import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const asrs = d.asrs || ({} as Partial<AssessmentData['asrs']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(asrs.a1WrapUpDetails ?? '');
    if (!val)
      missingItems.push(
        'Part A Q1 \u2014 Trouble wrapping up final details of a project once challenging parts are done'
      );
    else if (val === 'sometimes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASRS-A1',
        instrument: 'who-asrs-v1-1',
        points: 1,
        band: '',
        category: 'part-a',
        description:
          'Part A Q1 \u2014 Trouble wrapping up final details of a project once challenging parts are done: shaded-box positive (Sometimes) (+1).'
      });
    } else if (val === 'often') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASRS-A1',
        instrument: 'who-asrs-v1-1',
        points: 1,
        band: '',
        category: 'part-a',
        description:
          'Part A Q1 \u2014 Trouble wrapping up final details of a project once challenging parts are done: shaded-box positive (Often) (+1).'
      });
    } else if (val === 'very-often') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASRS-A1',
        instrument: 'who-asrs-v1-1',
        points: 1,
        band: '',
        category: 'part-a',
        description:
          'Part A Q1 \u2014 Trouble wrapping up final details of a project once challenging parts are done: shaded-box positive (Very Often) (+1).'
      });
    }
  }
  {
    const val = String(asrs.a2Organization ?? '');
    if (!val)
      missingItems.push(
        'Part A Q2 \u2014 Difficulty getting things in order for tasks requiring organization'
      );
    else if (val === 'sometimes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASRS-A2',
        instrument: 'who-asrs-v1-1',
        points: 1,
        band: '',
        category: 'part-a',
        description:
          'Part A Q2 \u2014 Difficulty getting things in order for tasks requiring organization: shaded-box positive (Sometimes) (+1).'
      });
    } else if (val === 'often') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASRS-A2',
        instrument: 'who-asrs-v1-1',
        points: 1,
        band: '',
        category: 'part-a',
        description:
          'Part A Q2 \u2014 Difficulty getting things in order for tasks requiring organization: shaded-box positive (Often) (+1).'
      });
    } else if (val === 'very-often') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASRS-A2',
        instrument: 'who-asrs-v1-1',
        points: 1,
        band: '',
        category: 'part-a',
        description:
          'Part A Q2 \u2014 Difficulty getting things in order for tasks requiring organization: shaded-box positive (Very Often) (+1).'
      });
    }
  }
  {
    const val = String(asrs.a3Appointments ?? '');
    if (!val)
      missingItems.push('Part A Q3 \u2014 Problems remembering appointments or obligations');
    else if (val === 'sometimes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASRS-A3',
        instrument: 'who-asrs-v1-1',
        points: 1,
        band: '',
        category: 'part-a',
        description:
          'Part A Q3 \u2014 Problems remembering appointments or obligations: shaded-box positive (Sometimes) (+1).'
      });
    } else if (val === 'often') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASRS-A3',
        instrument: 'who-asrs-v1-1',
        points: 1,
        band: '',
        category: 'part-a',
        description:
          'Part A Q3 \u2014 Problems remembering appointments or obligations: shaded-box positive (Often) (+1).'
      });
    } else if (val === 'very-often') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASRS-A3',
        instrument: 'who-asrs-v1-1',
        points: 1,
        band: '',
        category: 'part-a',
        description:
          'Part A Q3 \u2014 Problems remembering appointments or obligations: shaded-box positive (Very Often) (+1).'
      });
    }
  }
  {
    const val = String(asrs.a4AvoidThoughtTasks ?? '');
    if (!val)
      missingItems.push(
        'Part A Q4 \u2014 Avoid or delay starting tasks that require a lot of thought'
      );
    else if (val === 'often') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASRS-A4',
        instrument: 'who-asrs-v1-1',
        points: 1,
        band: '',
        category: 'part-a',
        description:
          'Part A Q4 \u2014 Avoid or delay starting tasks that require a lot of thought: shaded-box positive (Often) (+1).'
      });
    } else if (val === 'very-often') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASRS-A4',
        instrument: 'who-asrs-v1-1',
        points: 1,
        band: '',
        category: 'part-a',
        description:
          'Part A Q4 \u2014 Avoid or delay starting tasks that require a lot of thought: shaded-box positive (Very Often) (+1).'
      });
    }
  }
  {
    const val = String(asrs.a5Fidget ?? '');
    if (!val)
      missingItems.push(
        'Part A Q5 \u2014 Fidget or squirm with hands or feet when sitting for a long time'
      );
    else if (val === 'often') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASRS-A5',
        instrument: 'who-asrs-v1-1',
        points: 1,
        band: '',
        category: 'part-a',
        description:
          'Part A Q5 \u2014 Fidget or squirm with hands or feet when sitting for a long time: shaded-box positive (Often) (+1).'
      });
    } else if (val === 'very-often') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASRS-A5',
        instrument: 'who-asrs-v1-1',
        points: 1,
        band: '',
        category: 'part-a',
        description:
          'Part A Q5 \u2014 Fidget or squirm with hands or feet when sitting for a long time: shaded-box positive (Very Often) (+1).'
      });
    }
  }
  {
    const val = String(asrs.a6OverlyActive ?? '');
    if (!val)
      missingItems.push(
        'Part A Q6 \u2014 Feel overly active and compelled to do things, as if driven by a motor'
      );
    else if (val === 'often') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASRS-A6',
        instrument: 'who-asrs-v1-1',
        points: 1,
        band: '',
        category: 'part-a',
        description:
          'Part A Q6 \u2014 Feel overly active and compelled to do things, as if driven by a motor: shaded-box positive (Often) (+1).'
      });
    } else if (val === 'very-often') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASRS-A6',
        instrument: 'who-asrs-v1-1',
        points: 1,
        band: '',
        category: 'part-a',
        description:
          'Part A Q6 \u2014 Feel overly active and compelled to do things, as if driven by a motor: shaded-box positive (Very Often) (+1).'
      });
    }
  }
  {
    const val = String(asrs.partBShadedCount ?? '');
    if (!val)
      missingItems.push('Part B additional symptom count (Questions 7\u201318 in shaded boxes)');
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
