import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const flacc = d.flacc || ({} as Partial<AssessmentData['flacc']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(flacc.face ?? '');
    if (!val) missingItems.push('F \u2014 Face');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-FLACC-FACE',
        instrument: 'flacc-scale',
        points: 1,
        band: '',
        category: 'pain-behaviour',
        description: 'F \u2014 Face: 1 \u2014 Occasional grimace/frown, withdrawn (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-FLACC-FACE',
        instrument: 'flacc-scale',
        points: 2,
        band: '',
        category: 'pain-behaviour',
        description: 'F \u2014 Face: 2 \u2014 Frequent/constant quivering chin, clenched jaw (+2).'
      });
    }
  }
  {
    const val = String(flacc.legs ?? '');
    if (!val) missingItems.push('L \u2014 Legs');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-FLACC-LEGS',
        instrument: 'flacc-scale',
        points: 1,
        band: '',
        category: 'pain-behaviour',
        description: 'L \u2014 Legs: 1 \u2014 Uneasy, restless, tense (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-FLACC-LEGS',
        instrument: 'flacc-scale',
        points: 2,
        band: '',
        category: 'pain-behaviour',
        description: 'L \u2014 Legs: 2 \u2014 Kicking or legs drawn up (+2).'
      });
    }
  }
  {
    const val = String(flacc.activity ?? '');
    if (!val) missingItems.push('A \u2014 Activity');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-FLACC-ACTIVITY',
        instrument: 'flacc-scale',
        points: 1,
        band: '',
        category: 'pain-behaviour',
        description: 'A \u2014 Activity: 1 \u2014 Squirming, shifting back and forth, tense (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-FLACC-ACTIVITY',
        instrument: 'flacc-scale',
        points: 2,
        band: '',
        category: 'pain-behaviour',
        description: 'A \u2014 Activity: 2 \u2014 Arched, rigid, or jerking (+2).'
      });
    }
  }
  {
    const val = String(flacc.cry ?? '');
    if (!val) missingItems.push('C \u2014 Cry');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-FLACC-CRY',
        instrument: 'flacc-scale',
        points: 1,
        band: '',
        category: 'pain-behaviour',
        description: 'C \u2014 Cry: 1 \u2014 Moans or whimpers, occasional complaint (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-FLACC-CRY',
        instrument: 'flacc-scale',
        points: 2,
        band: '',
        category: 'pain-behaviour',
        description:
          'C \u2014 Cry: 2 \u2014 Crying steadily, screams/sobs, frequent complaints (+2).'
      });
    }
  }
  {
    const val = String(flacc.consolability ?? '');
    if (!val) missingItems.push('C \u2014 Consolability');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-FLACC-CONSOLABILITY',
        instrument: 'flacc-scale',
        points: 1,
        band: '',
        category: 'pain-behaviour',
        description:
          'C \u2014 Consolability: 1 \u2014 Reassured by occasional touching/hugging/talking (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-FLACC-CONSOLABILITY',
        instrument: 'flacc-scale',
        points: 2,
        band: '',
        category: 'pain-behaviour',
        description: 'C \u2014 Consolability: 2 \u2014 Difficult to console or comfort (+2).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
