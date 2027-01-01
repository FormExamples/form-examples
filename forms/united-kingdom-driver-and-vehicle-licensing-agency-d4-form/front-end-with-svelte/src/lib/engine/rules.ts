import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const d4 = d.d4 || ({} as Partial<AssessmentData['d4']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(d4.visionStandardMet ?? '');
    if (!val)
      missingItems.push(
        'Group 2 visual acuity (>=6/7.5 better eye, >=6/60 worse eye) & visual field'
      );
    else if (val === 'no') {
      rawScore += 3;
      firedRules.push({
        id: 'R-D4-VIS',
        instrument: 'dvla-d4',
        points: 3,
        band: '',
        category: 'vision',
        description: 'Does not meet Group 2 visual acuity/field standard \u2014 refer/unfit.'
      });
    }
  }
  {
    const val = String(d4.neurologicalClear ?? '');
    if (!val)
      missingItems.push(
        'No disqualifying neurological condition (seizure, TIA/stroke, blackouts, dementia)'
      );
    else if (val === 'no') {
      rawScore += 3;
      firedRules.push({
        id: 'R-D4-NEURO',
        instrument: 'dvla-d4',
        points: 3,
        band: '',
        category: 'neurology',
        description: 'Disqualifying or reportable neurological history present.'
      });
    }
  }
  {
    const val = String(d4.cardiacBpClear ?? '');
    if (!val)
      missingItems.push(
        'BP persistently <180/100 mmHg & no disqualifying cardiac arrhythmia/ACS/ICD'
      );
    else if (val === 'no') {
      rawScore += 3;
      firedRules.push({
        id: 'R-D4-CARD',
        instrument: 'dvla-d4',
        points: 3,
        band: '',
        category: 'cardiovascular',
        description: 'BP >=180/100 mmHg or disqualifying Group 2 cardiac condition.'
      });
    }
  }
  {
    const val = String(d4.sleepApnoeaControlled ?? '');
    if (!val)
      missingItems.push('No untreated obstructive sleep apnoea / excessive daytime sleepiness');
    else if (val === 'no') {
      rawScore += 3;
      firedRules.push({
        id: 'R-D4-SLEEP',
        instrument: 'dvla-d4',
        points: 3,
        band: '',
        category: 'respiratory-sleep',
        description:
          'Untreated OSA or excessive daytime sleepiness \u2014 must not drive until controlled.'
      });
    }
  }
  {
    const val = String(d4.psychiatricSubstanceClear ?? '');
    if (!val)
      missingItems.push('No disqualifying psychiatric disorder or alcohol/drug misuse/dependence');
    else if (val === 'no') {
      rawScore += 3;
      firedRules.push({
        id: 'R-D4-PSYCH',
        instrument: 'dvla-d4',
        points: 3,
        band: '',
        category: 'psychiatric-substance',
        description: 'Reportable psychiatric or substance-misuse concern present.'
      });
    }
  }
  {
    const val = String(d4.musculoskeletalClear ?? '');
    if (!val) missingItems.push('Adequate limb function/mobility for safe HGV/PCV control');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-D4-MSK',
        instrument: 'dvla-d4',
        points: 1,
        band: '',
        category: 'musculoskeletal',
        description: 'Musculoskeletal limitation requiring DVLA/mobility assessment (+1).'
      });
    }
  }
  {
    const val = String(d4.diabetesStatus ?? '');
    if (!val) missingItems.push('Diabetes mellitus treatment and Group 2 standard');
    else if (val === 'other-medication' || val === 'insulin-or-hypo-risk') {
      rawScore += 1;
      firedRules.push({
        id: 'R-D4-DIAB',
        instrument: 'dvla-d4',
        points: 1,
        band: '',
        category: 'diabetes',
        description: 'Treated diabetes: Group 2 driver must notify DVLA (+1).'
      });
    } else if (val === 'standard-not-met') {
      rawScore += 3;
      firedRules.push({
        id: 'R-D4-DIAB',
        instrument: 'dvla-d4',
        points: 3,
        band: '',
        category: 'diabetes',
        description: 'Diabetes does not meet the Group 2 standard (+3).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
