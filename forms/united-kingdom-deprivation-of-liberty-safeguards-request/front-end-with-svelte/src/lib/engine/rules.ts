import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const dols = d.dols || ({} as Partial<AssessmentData['dols']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(dols.lacksCapacityForCare ?? '');
    if (!val)
      missingItems.push(
        'Adult (>= 18) assessed as lacking capacity to consent to care/accommodation arrangements (MCA 2005)'
      );
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-DOLS-CAP',
        instrument: 'uk-mca-dols',
        points: 2,
        band: '',
        category: 'capacity',
        description: 'Lacks capacity to consent to care/accommodation (+2).'
      });
    }
  }
  {
    const val = String(dols.continuousSupervision ?? '');
    if (!val)
      missingItems.push(
        'Cheshire West Acid Test Part 1 \u2014 Subject to continuous supervision and control'
      );
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-DOLS-SUP',
        instrument: 'uk-mca-dols',
        points: 2,
        band: '',
        category: 'acid-test',
        description: 'Continuous supervision and control present (+2).'
      });
    }
  }
  {
    const val = String(dols.notFreeToLeave ?? '');
    if (!val)
      missingItems.push(
        'Cheshire West Acid Test Part 2 \u2014 Not free to leave (would be prevented if attempting to leave)'
      );
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-DOLS-FTL',
        instrument: 'uk-mca-dols',
        points: 2,
        band: '',
        category: 'acid-test',
        description: 'Person is not free to leave (+2).'
      });
    }
  }
  {
    const val = String(dols.alreadyDeprivedUrgent ?? '');
    if (!val)
      missingItems.push(
        'Deprivation of liberty is already occurring or imminent (requires 7-day Urgent Authorization)'
      );
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-DOLS-URG',
        instrument: 'uk-mca-dols',
        points: 2,
        band: '',
        category: 'urgency',
        description:
          'Deprivation already occurring \u2014 Urgent Authorization (max 7 days) required (+2).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
