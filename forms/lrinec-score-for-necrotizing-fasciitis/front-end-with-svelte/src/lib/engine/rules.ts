import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const lab = d.lab || ({} as Partial<AssessmentData['lab']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(lab.crpLevel ?? '');
    if (!val) missingItems.push('C-Reactive Protein (CRP)');
    else if (val === '150-or-more') {
      rawScore += 4;
      firedRules.push({
        id: 'R-LRINEC-CRP',
        instrument: 'lrinec',
        points: 4,
        band: '',
        category: 'inflammation',
        description: 'CRP >= 150 mg/L (+4).'
      });
    }
  }
  {
    const val = String(lab.wbcLevel ?? '');
    if (!val) missingItems.push('Total White Cell Count (\u00d710\u2079/L)');
    else if (val === '15-to-25') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LRINEC-WBC',
        instrument: 'lrinec',
        points: 1,
        band: '',
        category: 'haematology',
        description: 'WBC 15\u201325 \u00d710\u2079/L (+1).'
      });
    } else if (val === 'over-25') {
      rawScore += 2;
      firedRules.push({
        id: 'R-LRINEC-WBC',
        instrument: 'lrinec',
        points: 2,
        band: '',
        category: 'haematology',
        description: 'WBC > 25 \u00d710\u2079/L (+2).'
      });
    }
  }
  {
    const val = String(lab.hbLevel ?? '');
    if (!val) missingItems.push('Haemoglobin (g/dL)');
    else if (val === '11-to-13-5') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LRINEC-HB',
        instrument: 'lrinec',
        points: 1,
        band: '',
        category: 'haematology',
        description: 'Haemoglobin 11.0\u201313.5 g/dL (+1).'
      });
    } else if (val === 'under-11') {
      rawScore += 2;
      firedRules.push({
        id: 'R-LRINEC-HB',
        instrument: 'lrinec',
        points: 2,
        band: '',
        category: 'haematology',
        description: 'Haemoglobin < 11.0 g/dL (+2).'
      });
    }
  }
  {
    const val = String(lab.sodiumLevel ?? '');
    if (!val) missingItems.push('Serum Sodium (mmol/L)');
    else if (val === 'under-135') {
      rawScore += 2;
      firedRules.push({
        id: 'R-LRINEC-NA',
        instrument: 'lrinec',
        points: 2,
        band: '',
        category: 'chemistry',
        description: 'Serum sodium < 135 mmol/L (+2).'
      });
    }
  }
  {
    const val = String(lab.creatinineLevel ?? '');
    if (!val) missingItems.push('Serum Creatinine');
    else if (val === 'over-141') {
      rawScore += 2;
      firedRules.push({
        id: 'R-LRINEC-CR',
        instrument: 'lrinec',
        points: 2,
        band: '',
        category: 'renal',
        description: 'Serum creatinine > 141 \u00b5mol/L / 1.6 mg/dL (+2).'
      });
    }
  }
  {
    const val = String(lab.glucoseLevel ?? '');
    if (!val) missingItems.push('Serum Glucose');
    else if (val === 'over-10') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LRINEC-GLU',
        instrument: 'lrinec',
        points: 1,
        band: '',
        category: 'chemistry',
        description: 'Serum glucose > 10 mmol/L / 180 mg/dL (+1).'
      });
    }
  }
  {
    const val = String(lab.painOutOfProportion ?? '');
    if (!val)
      missingItems.push(
        'Clinical red flag: severe pain out of proportion, crepitus, haemorrhagic bullae, or shock?'
      );
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
