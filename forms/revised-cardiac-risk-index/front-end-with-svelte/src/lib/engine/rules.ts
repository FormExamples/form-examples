import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const rcri = d.rcri || ({} as Partial<AssessmentData['rcri']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(rcri.highRiskSurgery ?? '');
    if (!val)
      missingItems.push(
        'High-risk surgery (intraperitoneal, intrathoracic, or suprainguinal vascular)'
      );
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-RCRI-SURG',
        instrument: 'lee-rcri',
        points: 1,
        band: '',
        category: 'surgical',
        description: 'High-risk surgical procedure (+1).'
      });
    }
  }
  {
    const val = String(rcri.ischaemicHeartDisease ?? '');
    if (!val)
      missingItems.push(
        'History of ischaemic heart disease (MI, positive stress test, angina, nitrates, or Q waves)'
      );
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-RCRI-IHD',
        instrument: 'lee-rcri',
        points: 1,
        band: '',
        category: 'cardiac',
        description: 'History of ischaemic heart disease (+1).'
      });
    }
  }
  {
    const val = String(rcri.heartFailure ?? '');
    if (!val) missingItems.push('History of congestive heart failure');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-RCRI-CHF',
        instrument: 'lee-rcri',
        points: 1,
        band: '',
        category: 'cardiac',
        description: 'History of congestive heart failure (+1).'
      });
    }
  }
  {
    const val = String(rcri.cerebrovascularDisease ?? '');
    if (!val) missingItems.push('History of cerebrovascular disease (stroke or TIA)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-RCRI-CVD',
        instrument: 'lee-rcri',
        points: 1,
        band: '',
        category: 'neurologic',
        description: 'History of stroke or TIA (+1).'
      });
    }
  }
  {
    const val = String(rcri.insulinTherapy ?? '');
    if (!val) missingItems.push('Preoperative insulin treatment for diabetes mellitus');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-RCRI-INS',
        instrument: 'lee-rcri',
        points: 1,
        band: '',
        category: 'metabolic',
        description: 'Insulin-dependent diabetes mellitus (+1).'
      });
    }
  }
  {
    const val = String(rcri.creatinineOver2 ?? '');
    if (!val) missingItems.push('Preoperative serum creatinine > 2.0 mg/dL (> 177 \u00b5mol/L)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-RCRI-CR',
        instrument: 'lee-rcri',
        points: 1,
        band: '',
        category: 'renal',
        description: 'Preoperative serum creatinine > 2.0 mg/dL / 177 \u00b5mol/L (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
