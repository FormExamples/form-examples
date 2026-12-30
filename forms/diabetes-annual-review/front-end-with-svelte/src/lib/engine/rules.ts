import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const glycaemia = d.glycaemia || ({} as Partial<AssessmentData['glycaemia']>);
  const cardiorenal = d.cardiorenal || ({} as Partial<AssessmentData['cardiorenal']>);
  const screening = d.screening || ({} as Partial<AssessmentData['screening']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(glycaemia.hba1cBand ?? '');
    if (!val) missingItems.push('HbA1c glycaemic band');
    else if (val === 'over-75') {
      rawScore += 3;
      firedRules.push({
        id: 'R-DM-HBA1C-01',
        instrument: 'diabetes-annual-review',
        points: 3,
        band: '',
        category: 'glycaemic-control',
        description: 'HbA1c > 75 mmol/mol (>9.0%) \u2014 severely elevated glycaemia.'
      });
    } else if (val === '59-75') {
      rawScore += 1;
      firedRules.push({
        id: 'R-DM-HBA1C-01',
        instrument: 'diabetes-annual-review',
        points: 1,
        band: '',
        category: 'glycaemic-control',
        description: 'HbA1c 59\u201375 mmol/mol (7.5\u20139.0%) \u2014 above individualized target.'
      });
    }
  }
  {
    const val = String(glycaemia.severeHypoglycaemia ?? '');
    if (!val) missingItems.push('Severe hypoglycaemia or impaired awareness');
    else if (val === 'yes') {
      rawScore += 3;
      firedRules.push({
        id: 'R-DM-HYPO-01',
        instrument: 'diabetes-annual-review',
        points: 3,
        band: '',
        category: 'acute-safety',
        description:
          'Severe hypoglycaemia episode or impaired hypoglycaemia awareness in past 12 months.'
      });
    }
  }
  {
    const val = String(cardiorenal.bpControlled ?? '');
    if (!val) missingItems.push('Blood pressure at target (<=140/90 mmHg)');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-DM-BP-01',
        instrument: 'diabetes-annual-review',
        points: 1,
        band: '',
        category: 'cardiovascular',
        description: 'Blood pressure above target (>140/90 mmHg).'
      });
    }
  }
  {
    const val = String(cardiorenal.albuminuriaPresent ?? '');
    if (!val) missingItems.push('Urine ACR albuminuria (>=3 mg/mmol) or eGFR decline');
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-DM-RENAL-01',
        instrument: 'diabetes-annual-review',
        points: 2,
        band: '',
        category: 'renal',
        description:
          'Elevated urine ACR (>=3 mg/mmol) or declining eGFR \u2014 diabetic kidney disease risk.'
      });
    }
  }
  {
    const val = String(screening.footRiskStatus ?? '');
    if (!val) missingItems.push('Annual foot examination risk status');
    else if (val === 'active-ulcer') {
      rawScore += 4;
      firedRules.push({
        id: 'R-DM-FOOT-01',
        instrument: 'diabetes-annual-review',
        points: 4,
        band: '',
        category: 'microvascular',
        description:
          'Active diabetic foot ulcer or Charcot arthropathy \u2014 urgent MDT foot clinic.'
      });
    } else if (val === 'high-moderate') {
      rawScore += 2;
      firedRules.push({
        id: 'R-DM-FOOT-01',
        instrument: 'diabetes-annual-review',
        points: 2,
        band: '',
        category: 'microvascular',
        description: 'Moderate or high diabetic foot risk \u2014 podiatry referral.'
      });
    }
  }
  {
    const val = String(screening.retinalScreeningCurrent ?? '');
    if (!val) missingItems.push('Diabetic eye screening up to date');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-DM-EYE-01',
        instrument: 'diabetes-annual-review',
        points: 1,
        band: '',
        category: 'care-process',
        description: 'Diabetic retinal screening overdue or declined.'
      });
    }
  }
  {
    const val = String(screening.lipidsAndStatinReviewed ?? '');
    if (!val) missingItems.push('Lipid profile and statin/SGLT2i optimization reviewed');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-DM-LIPID-01',
        instrument: 'diabetes-annual-review',
        points: 1,
        band: '',
        category: 'care-process',
        description: 'Lipids and cardiovascular risk reduction not yet reviewed.'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
