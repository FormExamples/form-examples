import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const mascc = d.mascc || ({} as Partial<AssessmentData['mascc']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(mascc.burdenOfIllness ?? '');
    if (!val) missingItems.push('Burden of febrile neutropenia illness');
    else if (val === 'no-or-mild') {
      rawScore += 5;
      firedRules.push({
        id: 'R-MASCC-BUR',
        instrument: 'mascc-index',
        points: 5,
        band: '',
        category: 'clinical',
        description: 'No or mild symptoms (+5).'
      });
    } else if (val === 'moderate') {
      rawScore += 3;
      firedRules.push({
        id: 'R-MASCC-BUR',
        instrument: 'mascc-index',
        points: 3,
        band: '',
        category: 'clinical',
        description: 'Moderate symptoms (+3).'
      });
    }
  }
  {
    const val = String(mascc.noHypotension ?? '');
    if (!val) missingItems.push('No hypotension (SBP > 90 mmHg)');
    else if (val === 'yes') {
      rawScore += 5;
      firedRules.push({
        id: 'R-MASCC-BP',
        instrument: 'mascc-index',
        points: 5,
        band: '',
        category: 'haemodynamics',
        description: 'No hypotension \u2014 SBP > 90 mmHg (+5).'
      });
    }
  }
  {
    const val = String(mascc.noCopd ?? '');
    if (!val) missingItems.push('No chronic obstructive pulmonary disease (COPD)');
    else if (val === 'yes') {
      rawScore += 4;
      firedRules.push({
        id: 'R-MASCC-COPD',
        instrument: 'mascc-index',
        points: 4,
        band: '',
        category: 'comorbidity',
        description: 'No COPD (+4).'
      });
    }
  }
  {
    const val = String(mascc.solidTumourOrNoFungal ?? '');
    if (!val)
      missingItems.push('Solid tumour OR haematologic malignancy with NO prior fungal infection');
    else if (val === 'yes') {
      rawScore += 4;
      firedRules.push({
        id: 'R-MASCC-TUM',
        instrument: 'mascc-index',
        points: 4,
        band: '',
        category: 'oncology',
        description: 'Solid tumour or no prior fungal infection (+4).'
      });
    }
  }
  {
    const val = String(mascc.noDehydrationIv ?? '');
    if (!val) missingItems.push('No dehydration requiring parenteral IV fluids');
    else if (val === 'yes') {
      rawScore += 3;
      firedRules.push({
        id: 'R-MASCC-DEH',
        instrument: 'mascc-index',
        points: 3,
        band: '',
        category: 'clinical',
        description: 'No dehydration requiring IV fluids (+3).'
      });
    }
  }
  {
    const val = String(mascc.outpatientStatus ?? '');
    if (!val) missingItems.push('Outpatient status at onset of fever');
    else if (val === 'yes') {
      rawScore += 3;
      firedRules.push({
        id: 'R-MASCC-OUT',
        instrument: 'mascc-index',
        points: 3,
        band: '',
        category: 'setting',
        description: 'Outpatient at onset of fever (+3).'
      });
    }
  }
  {
    const val = String(mascc.ageUnder60 ?? '');
    if (!val) missingItems.push('Age < 60 years');
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-MASCC-AGE',
        instrument: 'mascc-index',
        points: 2,
        band: '',
        category: 'demographics',
        description: 'Age < 60 years (+2).'
      });
    }
  }
  const totalScore = rawScore;
  // Hypotension, or severe or moribund illness, excludes outpatient care whatever the total.
  const hypotension = mascc.noHypotension === 'no';
  const severe = mascc.burdenOfIllness === 'severe-or-moribund';
  // The highest total still possible once the unanswered items are answered.
  const weights = [
    ['burdenOfIllness', 5],
    ['noHypotension', 5],
    ['noCopd', 4],
    ['solidTumourOrNoFungal', 4],
    ['noDehydrationIv', 3],
    ['outpatientStatus', 3],
    ['ageUnder60', 2]
  ] as const;
  const maxScore = weights.reduce<number>(
    (sum, [key, points]) => (mascc[key] ? sum : sum + points),
    totalScore
  );
  return { rawScore, totalScore, maxScore, hypotension, severe, firedRules, missingItems };
}
