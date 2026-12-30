import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const highRisk = d.highRisk || ({} as Partial<AssessmentData['highRisk']>);
  const mediumRisk = d.mediumRisk || ({} as Partial<AssessmentData['mediumRisk']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(highRisk.gcsUnder15At2h ?? '');
    if (!val) missingItems.push('GCS < 15 at 2 hours post-injury');
    else if (val === 'yes') {
      rawScore += 3;
      firedRules.push({
        id: 'R-CCHR-HIGH-GCS',
        instrument: 'canadian-ct-head',
        points: 3,
        band: '',
        category: 'high-risk',
        description: 'High-risk: GCS < 15 at 2 hours post-injury.'
      });
    }
  }
  {
    const val = String(highRisk.openOrDepressedSkullFracture ?? '');
    if (!val) missingItems.push('Suspected open or depressed skull fracture');
    else if (val === 'yes') {
      rawScore += 3;
      firedRules.push({
        id: 'R-CCHR-HIGH-SKULL',
        instrument: 'canadian-ct-head',
        points: 3,
        band: '',
        category: 'high-risk',
        description: 'High-risk: suspected open or depressed skull fracture.'
      });
    }
  }
  {
    const val = String(highRisk.basalSkullFractureSign ?? '');
    if (!val) missingItems.push('Any sign of basal skull fracture');
    else if (val === 'yes') {
      rawScore += 3;
      firedRules.push({
        id: 'R-CCHR-HIGH-BASAL',
        instrument: 'canadian-ct-head',
        points: 3,
        band: '',
        category: 'high-risk',
        description:
          'High-risk: sign of basal skull fracture (haemotympanum, raccoon eyes, Battle sign, CSF leak).'
      });
    }
  }
  {
    const val = String(highRisk.vomitingTwoOrMore ?? '');
    if (!val) missingItems.push('>= 2 episodes of vomiting');
    else if (val === 'yes') {
      rawScore += 3;
      firedRules.push({
        id: 'R-CCHR-HIGH-VOMIT',
        instrument: 'canadian-ct-head',
        points: 3,
        band: '',
        category: 'high-risk',
        description: 'High-risk: >= 2 episodes of vomiting.'
      });
    }
  }
  {
    const val = String(highRisk.age65OrOlder ?? '');
    if (!val) missingItems.push('Age >= 65 years');
    else if (val === 'yes') {
      rawScore += 3;
      firedRules.push({
        id: 'R-CCHR-HIGH-AGE',
        instrument: 'canadian-ct-head',
        points: 3,
        band: '',
        category: 'high-risk',
        description: 'High-risk: age >= 65 years.'
      });
    }
  }
  {
    const val = String(mediumRisk.retrogradeAmnesia30Min ?? '');
    if (!val) missingItems.push('Retrograde amnesia >= 30 minutes before impact');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-CCHR-MED-AMNESIA',
        instrument: 'canadian-ct-head',
        points: 1,
        band: '',
        category: 'medium-risk',
        description: 'Medium-risk: retrograde amnesia >= 30 minutes.'
      });
    }
  }
  {
    const val = String(mediumRisk.dangerousMechanism ?? '');
    if (!val) missingItems.push('Dangerous mechanism of injury');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-CCHR-MED-MECH',
        instrument: 'canadian-ct-head',
        points: 1,
        band: '',
        category: 'medium-risk',
        description:
          'Medium-risk: dangerous mechanism (pedestrian struck, ejected from vehicle, fall >3 ft / 5 stairs).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
