import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const bb = d.bb || ({} as Partial<AssessmentData['bb']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(bb.automaticEligibility ?? '');
    if (!val)
      missingItems.push(
        'Automatic statutory eligibility (PIP 8+ points Moving Around, PIP 10 points descriptor E Planning Journeys, Higher Rate DLA Mobility, Severely Sight Impaired, War Pensioners Mobility Supplement, AFCS tariff 1-8)'
      );
    else if (val === 'yes') {
      rawScore += 6;
      firedRules.push({
        id: 'R-BB-AUTO',
        instrument: 'uk-dft-blue-badge',
        points: 6,
        band: '',
        category: 'automatic',
        description: 'Meets automatic statutory Blue Badge eligibility (+6).'
      });
    }
  }
  {
    const val = String(bb.walkingDifficulty ?? '');
    if (!val)
      missingItems.push(
        'Enduring (>=3 yr) physical walking impairment (unable to walk, considerable difficulty, or serious health risk from effort)'
      );
    else if (val === 'mild-discomfort') {
      rawScore += 1;
      firedRules.push({
        id: 'R-BB-WALK',
        instrument: 'uk-dft-blue-badge',
        points: 1,
        band: '',
        category: 'physical-mobility',
        description: 'Mild walking discomfort not meeting substantial threshold (+1).'
      });
    } else if (val === 'considerable-difficulty-or-unable') {
      rawScore += 5;
      firedRules.push({
        id: 'R-BB-WALK',
        instrument: 'uk-dft-blue-badge',
        points: 5,
        band: '',
        category: 'physical-mobility',
        description: 'Unable to walk or experiences very considerable difficulty walking (+5).'
      });
    }
  }
  {
    const val = String(bb.nonVisibleDisability ?? '');
    if (!val)
      missingItems.push(
        'Non-visible (hidden) disability causing overwhelming psychological distress or serious safety risk in traffic during a journey'
      );
    else if (val === 'yes') {
      rawScore += 5;
      firedRules.push({
        id: 'R-BB-HID',
        instrument: 'uk-dft-blue-badge',
        points: 5,
        band: '',
        category: 'hidden-disability',
        description:
          'Non-visible disability causing overwhelming distress or serious safety risk (+5).'
      });
    }
  }
  {
    const val = String(bb.enduringThreeYears ?? '');
    if (!val)
      missingItems.push(
        'Condition is enduring and substantial (expected to last at least 3 years)'
      );
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-BB-END',
        instrument: 'uk-dft-blue-badge',
        points: 1,
        band: '',
        category: 'duration',
        description: 'Enduring substantial condition (>= 3 years) (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
