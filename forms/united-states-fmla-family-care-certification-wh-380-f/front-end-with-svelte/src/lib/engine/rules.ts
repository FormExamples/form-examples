import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const fmla = d.fmla || ({} as Partial<AssessmentData['fmla']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(fmla.qualifyingFamilyRelationship ?? '');
    if (!val)
      missingItems.push('Care is for qualifying FMLA family member (spouse, child, or parent)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-380F-REL',
        instrument: 'us-dol-wh-380-f',
        points: 1,
        band: '',
        category: 'eligibility',
        description: 'Qualifying family relationship (spouse/child/parent) (+1).'
      });
    }
  }
  {
    const val = String(fmla.seriousHealthCondition ?? '');
    if (!val)
      missingItems.push(
        'Family member meets 29 CFR 825.113 Serious Health Condition criteria (inpatient, chronic, or incapacity >3 days)'
      );
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-380F-SHC',
        instrument: 'us-dol-wh-380-f',
        points: 2,
        band: '',
        category: 'clinical-criteria',
        description: 'Serious Health Condition criteria met (+2).'
      });
    }
  }
  {
    const val = String(fmla.careNeededFromEmployee ?? '');
    if (!val)
      missingItems.push(
        'Employee is needed to provide physical/psychological care or transport for medical treatment'
      );
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-380F-CARE',
        instrument: 'us-dol-wh-380-f',
        points: 2,
        band: '',
        category: 'care-need',
        description: 'Employee care/supervision clinically needed (+2).'
      });
    }
  }
  {
    const val = String(fmla.leaveSchedule ?? '');
    if (!val) missingItems.push('Certified family-care leave schedule');
    else if (val === 'continuous') {
      rawScore += 1;
      firedRules.push({
        id: 'R-380F-SCH',
        instrument: 'us-dol-wh-380-f',
        points: 1,
        band: '',
        category: 'schedule',
        description: 'Continuous family-care leave certified (+1).'
      });
    } else if (val === 'intermittent-or-reduced') {
      rawScore += 1;
      firedRules.push({
        id: 'R-380F-SCH',
        instrument: 'us-dol-wh-380-f',
        points: 1,
        band: '',
        category: 'schedule',
        description: 'Intermittent or reduced-schedule leave certified (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
