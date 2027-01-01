import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const cci = d.cci || ({} as Partial<AssessmentData['cci']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(cci.ageBand ?? '');
    if (!val) missingItems.push('Age band');
    else if (val === '50-59') {
      rawScore += 1;
      firedRules.push({
        id: 'R-CCI-AGE',
        instrument: 'charlson-cci',
        points: 1,
        band: '',
        category: 'age',
        description: 'Age 50\u201359 years (+1).'
      });
    } else if (val === '60-69') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CCI-AGE',
        instrument: 'charlson-cci',
        points: 2,
        band: '',
        category: 'age',
        description: 'Age 60\u201369 years (+2).'
      });
    } else if (val === '70-79') {
      rawScore += 3;
      firedRules.push({
        id: 'R-CCI-AGE',
        instrument: 'charlson-cci',
        points: 3,
        band: '',
        category: 'age',
        description: 'Age 70\u201379 years (+3).'
      });
    } else if (val === '80-plus') {
      rawScore += 4;
      firedRules.push({
        id: 'R-CCI-AGE',
        instrument: 'charlson-cci',
        points: 4,
        band: '',
        category: 'age',
        description: 'Age >= 80 years (+4).'
      });
    }
  }
  {
    const val = String(cci.miOrChfOrPvd ?? '');
    if (!val)
      missingItems.push(
        'Myocardial infarction, CHF, or peripheral vascular disease (count present)'
      );
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-CCI-CARD',
        instrument: 'charlson-cci',
        points: 1,
        band: '',
        category: 'cardiovascular',
        description: 'One cardiovascular comorbidity (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CCI-CARD',
        instrument: 'charlson-cci',
        points: 2,
        band: '',
        category: 'cardiovascular',
        description: 'Two cardiovascular comorbidities (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-CCI-CARD',
        instrument: 'charlson-cci',
        points: 3,
        band: '',
        category: 'cardiovascular',
        description: 'MI, CHF, and PVD all present (+3).'
      });
    }
  }
  {
    const val = String(cci.cvaDementiaCopd ?? '');
    if (!val)
      missingItems.push(
        'CVA/TIA, dementia, COPD, connective tissue, or peptic ulcer (count present)'
      );
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-CCI-GEN',
        instrument: 'charlson-cci',
        points: 1,
        band: '',
        category: 'systemic',
        description: 'One 1-point chronic systemic comorbidity (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CCI-GEN',
        instrument: 'charlson-cci',
        points: 2,
        band: '',
        category: 'systemic',
        description: 'Two 1-point systemic comorbidities (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-CCI-GEN',
        instrument: 'charlson-cci',
        points: 4,
        band: '',
        category: 'systemic',
        description: '4 1-point systemic comorbidities (+4).'
      });
    } else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-CCI-GEN',
        instrument: 'charlson-cci',
        points: 5,
        band: '',
        category: 'systemic',
        description: '5 1-point systemic comorbidities (+5).'
      });
    } else if (val === '3-plus') {
      rawScore += 3;
      firedRules.push({
        id: 'R-CCI-GEN',
        instrument: 'charlson-cci',
        points: 3,
        band: '',
        category: 'systemic',
        description: 'Three 1-point systemic comorbidities (+3).'
      });
    }
  }
  {
    const val = String(cci.diabetesTier ?? '');
    if (!val) missingItems.push('Diabetes mellitus (mutually exclusive tier)');
    else if (val === 'uncomplicated') {
      rawScore += 1;
      firedRules.push({
        id: 'R-CCI-DM',
        instrument: 'charlson-cci',
        points: 1,
        band: '',
        category: 'metabolic',
        description: 'Uncomplicated diabetes mellitus (+1).'
      });
    } else if (val === 'end-organ-damage') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CCI-DM',
        instrument: 'charlson-cci',
        points: 2,
        band: '',
        category: 'metabolic',
        description: 'Diabetes with end-organ damage (+2).'
      });
    }
  }
  {
    const val = String(cci.liverTier ?? '');
    if (!val) missingItems.push('Liver disease (mutually exclusive tier)');
    else if (val === 'mild') {
      rawScore += 1;
      firedRules.push({
        id: 'R-CCI-LIV',
        instrument: 'charlson-cci',
        points: 1,
        band: '',
        category: 'hepatic',
        description: 'Mild liver disease (+1).'
      });
    } else if (val === 'moderate-severe') {
      rawScore += 3;
      firedRules.push({
        id: 'R-CCI-LIV',
        instrument: 'charlson-cci',
        points: 3,
        band: '',
        category: 'hepatic',
        description: 'Moderate-to-severe liver disease (+3).'
      });
    }
  }
  {
    const val = String(cci.renalDisease ?? '');
    if (!val)
      missingItems.push(
        'Moderate-to-severe chronic kidney disease (Cr >3 mg/dL, dialysis, or transplant)'
      );
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CCI-REN',
        instrument: 'charlson-cci',
        points: 2,
        band: '',
        category: 'renal',
        description: 'Moderate-to-severe chronic kidney disease (+2).'
      });
    }
  }
  {
    const val = String(cci.hemiplegia ?? '');
    if (!val) missingItems.push('Hemiplegia or paraplegia');
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CCI-HEMI',
        instrument: 'charlson-cci',
        points: 2,
        band: '',
        category: 'neurologic',
        description: 'Hemiplegia/paraplegia (+2).'
      });
    }
  }
  {
    const val = String(cci.malignancyTier ?? '');
    if (!val) missingItems.push('Malignancy (mutually exclusive tier)');
    else if (val === 'localized-or-haem') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CCI-CA',
        instrument: 'charlson-cci',
        points: 2,
        band: '',
        category: 'oncology',
        description: 'Localized solid tumour, leukaemia, or lymphoma (+2).'
      });
    } else if (val === 'metastatic') {
      rawScore += 6;
      firedRules.push({
        id: 'R-CCI-CA',
        instrument: 'charlson-cci',
        points: 6,
        band: '',
        category: 'oncology',
        description: 'Metastatic solid tumour (+6).'
      });
    }
  }
  {
    const val = String(cci.aids ?? '');
    if (!val) missingItems.push('AIDS');
    else if (val === 'yes') {
      rawScore += 6;
      firedRules.push({
        id: 'R-CCI-AIDS',
        instrument: 'charlson-cci',
        points: 6,
        band: '',
        category: 'immunology',
        description: 'AIDS (+6).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
