import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const orbit = d.orbit || ({} as Partial<AssessmentData['orbit']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(orbit.olderAge75 ?? '');
    if (!val) missingItems.push('O \u2014 Older age (>= 75 years)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ORB-AGE',
        instrument: 'orbit-af',
        points: 1,
        band: '',
        category: 'age',
        description: 'Age >= 75 years (+1).'
      });
    }
  }
  {
    const val = String(orbit.reducedHbAnaemia ?? '');
    if (!val)
      missingItems.push(
        'R \u2014 Reduced haemoglobin (<13 g/dL men, <12 g/dL women), haematocrit, or history of anaemia'
      );
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-ORB-HB',
        instrument: 'orbit-af',
        points: 2,
        band: '',
        category: 'haematology',
        description: 'Reduced haemoglobin / anaemia (+2).'
      });
    }
  }
  {
    const val = String(orbit.bleedingHistory ?? '');
    if (!val)
      missingItems.push(
        'B \u2014 Bleeding history (GI, intracranial, or major haemorrhagic event)'
      );
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-ORB-BLD',
        instrument: 'orbit-af',
        points: 2,
        band: '',
        category: 'bleeding',
        description: 'History of major bleeding (+2).'
      });
    }
  }
  {
    const val = String(orbit.insufficientKidney ?? '');
    if (!val)
      missingItems.push('I \u2014 Insufficient kidney function (eGFR < 60 mL/min/1.73m\u00b2)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ORB-REN',
        instrument: 'orbit-af',
        points: 1,
        band: '',
        category: 'renal',
        description: 'eGFR < 60 mL/min/1.73m\u00b2 (+1).'
      });
    }
  }
  {
    const val = String(orbit.antiplateletTherapy ?? '');
    if (!val)
      missingItems.push(
        'T \u2014 Treatment with antiplatelet agent (aspirin, clopidogrel, prasugrel, ticagrelor)'
      );
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ORB-APT',
        instrument: 'orbit-af',
        points: 1,
        band: '',
        category: 'medication',
        description: 'Concomitant antiplatelet therapy (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
