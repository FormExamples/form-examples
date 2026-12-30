import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const gout = d.gout || ({} as Partial<AssessmentData['gout']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(gout.maleSex ?? '');
    if (!val) missingItems.push('Male sex');
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-GOUT-SEX',
        instrument: 'janssens-gout',
        points: 2,
        band: '',
        category: 'demographics',
        description: 'Male sex (+2).'
      });
    }
  }
  {
    const val = String(gout.previousAttack ?? '');
    if (!val) missingItems.push('Previous patient-reported arthritis attack');
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-GOUT-PREV',
        instrument: 'janssens-gout',
        points: 2,
        band: '',
        category: 'history',
        description: 'Previous arthritis attack (+2).'
      });
    }
  }
  {
    const val = String(gout.onsetWithin1Day ?? '');
    if (!val) missingItems.push('Symptom onset reaching peak within 1 day');
    else if (val === 'yes') {
      rawScore += 0.5;
      firedRules.push({
        id: 'R-GOUT-ONS',
        instrument: 'janssens-gout',
        points: 0.5,
        band: '',
        category: 'history',
        description: 'Rapid onset within 1 day (+0.5).'
      });
    }
  }
  {
    const val = String(gout.jointRedness ?? '');
    if (!val) missingItems.push('Joint erythema / redness');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-GOUT-RED',
        instrument: 'janssens-gout',
        points: 1,
        band: '',
        category: 'exam',
        description: 'Joint redness (+1).'
      });
    }
  }
  {
    const val = String(gout.firstMtpJoint ?? '');
    if (!val) missingItems.push('First metatarsophalangeal (1st MTP / podagra) joint involvement');
    else if (val === 'yes') {
      rawScore += 2.5;
      firedRules.push({
        id: 'R-GOUT-MTP',
        instrument: 'janssens-gout',
        points: 2.5,
        band: '',
        category: 'exam',
        description: 'First MTP joint involvement (+2.5).'
      });
    }
  }
  {
    const val = String(gout.hypertensionOrCvd ?? '');
    if (!val) missingItems.push('Hypertension or >= 1 cardiovascular disease');
    else if (val === 'yes') {
      rawScore += 1.5;
      firedRules.push({
        id: 'R-GOUT-CVD',
        instrument: 'janssens-gout',
        points: 1.5,
        band: '',
        category: 'comorbidity',
        description: 'Hypertension or cardiovascular disease (+1.5).'
      });
    }
  }
  {
    const val = String(gout.uricAcidHigh ?? '');
    if (!val) missingItems.push('Serum uric acid > 0.35 mmol/L (> 5.88 mg/dL)');
    else if (val === 'yes') {
      rawScore += 3.5;
      firedRules.push({
        id: 'R-GOUT-SUA',
        instrument: 'janssens-gout',
        points: 3.5,
        band: '',
        category: 'labs',
        description: 'Serum uric acid > 0.35 mmol/L (+3.5).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
