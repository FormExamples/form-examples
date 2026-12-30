import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const rec = d.rec || ({} as Partial<AssessmentData['rec']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(rec.activity ?? '');
    if (!val) missingItems.push('Activity');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ALD-ACTIVI',
        instrument: 'modified-aldrete',
        points: 1,
        band: '',
        category: 'recovery',
        description: 'Activity: 1 \u2014 Able to move 2 extremities (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-ALD-ACTIVI',
        instrument: 'modified-aldrete',
        points: 2,
        band: '',
        category: 'recovery',
        description: 'Activity: 2 \u2014 Able to move all 4 extremities (+2).'
      });
    }
  }
  {
    const val = String(rec.respiration ?? '');
    if (!val) missingItems.push('Respiration');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ALD-RESPIR',
        instrument: 'modified-aldrete',
        points: 1,
        band: '',
        category: 'recovery',
        description: 'Respiration: 1 \u2014 Dyspnoea, shallow or limited breathing (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-ALD-RESPIR',
        instrument: 'modified-aldrete',
        points: 2,
        band: '',
        category: 'recovery',
        description: 'Respiration: 2 \u2014 Able to breathe deeply and cough freely (+2).'
      });
    }
  }
  {
    const val = String(rec.circulation ?? '');
    if (!val) missingItems.push('Circulation (Blood Pressure)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ALD-CIRCUL',
        instrument: 'modified-aldrete',
        points: 1,
        band: '',
        category: 'recovery',
        description:
          'Circulation (Blood Pressure): 1 \u2014 BP +/- 20\u201349% of pre-anaesthetic level (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-ALD-CIRCUL',
        instrument: 'modified-aldrete',
        points: 2,
        band: '',
        category: 'recovery',
        description:
          'Circulation (Blood Pressure): 2 \u2014 BP within +/- 20% of pre-anaesthetic level (+2).'
      });
    }
  }
  {
    const val = String(rec.consciousness ?? '');
    if (!val) missingItems.push('Consciousness');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ALD-CONSCI',
        instrument: 'modified-aldrete',
        points: 1,
        band: '',
        category: 'recovery',
        description: 'Consciousness: 1 \u2014 Arousable on calling (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-ALD-CONSCI',
        instrument: 'modified-aldrete',
        points: 2,
        band: '',
        category: 'recovery',
        description: 'Consciousness: 2 \u2014 Fully awake (+2).'
      });
    }
  }
  {
    const val = String(rec.oxygenSaturation ?? '');
    if (!val) missingItems.push('Oxygen Saturation (SpO\u2082)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ALD-OXYGEN',
        instrument: 'modified-aldrete',
        points: 1,
        band: '',
        category: 'recovery',
        description:
          'Oxygen Saturation (SpO\u2082): 1 \u2014 Needs supplemental O\u2082 to maintain SpO\u2082 > 90% (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-ALD-OXYGEN',
        instrument: 'modified-aldrete',
        points: 2,
        band: '',
        category: 'recovery',
        description:
          'Oxygen Saturation (SpO\u2082): 2 \u2014 Able to maintain SpO\u2082 > 92% on room air (+2).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
