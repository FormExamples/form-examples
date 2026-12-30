import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const mfs = d.mfs || ({} as Partial<AssessmentData['mfs']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(mfs.historyOfFalling ?? '');
    if (!val) missingItems.push('1. History of falling (immediate or within 3 months)');
    else if (val === '25') {
      rawScore += 25;
      firedRules.push({
        id: 'R-MFS-HIST',
        instrument: 'morse-fall-scale',
        points: 25,
        band: '',
        category: 'falls',
        description: 'History of falling within 3 months (+25).'
      });
    }
  }
  {
    const val = String(mfs.secondaryDiagnosis ?? '');
    if (!val) missingItems.push('2. Secondary diagnosis (>= 2 medical diagnoses in chart)');
    else if (val === '15') {
      rawScore += 15;
      firedRules.push({
        id: 'R-MFS-DIAG',
        instrument: 'morse-fall-scale',
        points: 15,
        band: '',
        category: 'comorbidity',
        description: 'Secondary medical diagnosis (+15).'
      });
    }
  }
  {
    const val = String(mfs.ambulatoryAid ?? '');
    if (!val) missingItems.push('3. Ambulatory aid');
    else if (val === '15') {
      rawScore += 15;
      firedRules.push({
        id: 'R-MFS-AID',
        instrument: 'morse-fall-scale',
        points: 15,
        band: '',
        category: 'mobility',
        description: 'Uses crutches, cane, or walker (+15).'
      });
    } else if (val === '30') {
      rawScore += 30;
      firedRules.push({
        id: 'R-MFS-AID',
        instrument: 'morse-fall-scale',
        points: 30,
        band: '',
        category: 'mobility',
        description: 'Clutches furniture for support (+30).'
      });
    }
  }
  {
    const val = String(mfs.ivOrHeparinLock ?? '');
    if (!val) missingItems.push('4. Intravenous therapy or heparin/saline lock');
    else if (val === '20') {
      rawScore += 20;
      firedRules.push({
        id: 'R-MFS-IV',
        instrument: 'morse-fall-scale',
        points: 20,
        band: '',
        category: 'lines',
        description: 'IV therapy or heparin/saline lock (+20).'
      });
    }
  }
  {
    const val = String(mfs.gait ?? '');
    if (!val) missingItems.push('5. Gait');
    else if (val === '10') {
      rawScore += 10;
      firedRules.push({
        id: 'R-MFS-GAIT',
        instrument: 'morse-fall-scale',
        points: 10,
        band: '',
        category: 'mobility',
        description: 'Weak gait (+10).'
      });
    } else if (val === '20') {
      rawScore += 20;
      firedRules.push({
        id: 'R-MFS-GAIT',
        instrument: 'morse-fall-scale',
        points: 20,
        band: '',
        category: 'mobility',
        description: 'Impaired gait (+20).'
      });
    }
  }
  {
    const val = String(mfs.mentalStatus ?? '');
    if (!val) missingItems.push('6. Mental status (awareness of own mobility limits)');
    else if (val === '15') {
      rawScore += 15;
      firedRules.push({
        id: 'R-MFS-MENT',
        instrument: 'morse-fall-scale',
        points: 15,
        band: '',
        category: 'cognition',
        description: 'Overestimates or forgets own mobility limitations (+15).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
