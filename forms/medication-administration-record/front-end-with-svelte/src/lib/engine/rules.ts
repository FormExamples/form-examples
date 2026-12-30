import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const mar = d.mar || ({} as Partial<AssessmentData['mar']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(mar.fiveRightsVerified ?? '');
    if (!val)
      missingItems.push(
        'Five Rights verified (Right patient, drug, dose, route, time) via barcode/wristband'
      );
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MAR-5R',
        instrument: 'inpatient-mar',
        points: 1,
        band: '',
        category: 'safety-check',
        description: 'Five Rights verified (+1).'
      });
    }
  }
  {
    const val = String(mar.allergyChecked ?? '');
    if (!val) missingItems.push('Allergy & contraindication status verified before administration');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MAR-ALG',
        instrument: 'inpatient-mar',
        points: 1,
        band: '',
        category: 'safety-check',
        description: 'Allergy status checked (+1).'
      });
    }
  }
  {
    const val = String(mar.highAlertDoubleChecked ?? '');
    if (!val)
      missingItems.push(
        'High-alert medication (insulin, anticoagulant, opioid, KCl, chemo) independent double-check'
      );
    else if (val === 'not-applicable') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MAR-HA',
        instrument: 'inpatient-mar',
        points: 1,
        band: '',
        category: 'high-alert',
        description: 'Not a high-alert medication (+1).'
      });
    } else if (val === 'double-checked') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MAR-HA',
        instrument: 'inpatient-mar',
        points: 1,
        band: '',
        category: 'high-alert',
        description: 'High-alert drug independently double-checked (+1).'
      });
    }
  }
  {
    const val = String(mar.administrationStatus ?? '');
    if (!val) missingItems.push('Dose administration outcome');
    else if (val === 'given-on-time') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MAR-OUT',
        instrument: 'inpatient-mar',
        points: 1,
        band: '',
        category: 'outcome',
        description: 'Dose administered on time (+1).'
      });
    } else if (val === 'withheld-clinical-reason') {
      rawScore += 1;
      firedRules.push({
        id: 'R-MAR-OUT',
        instrument: 'inpatient-mar',
        points: 1,
        band: '',
        category: 'outcome',
        description: 'Appropriately withheld with documented clinical reason (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
