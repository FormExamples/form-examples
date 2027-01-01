import type { AssessmentData, FiredRule } from './types.js';

// DVLA requires glucose testing around driving for insulin, and for a
// sulphonylurea or glinide in Group 2. It is only advisory for Group 1 on those,
// and not required for diet or metformin.
function testingRequired(dvla: Partial<AssessmentData['dvla']>): boolean {
  return (
    dvla.insulinOrSulphonylurea === 'insulin' ||
    (dvla.insulinOrSulphonylurea === 'sulphonylurea' && dvla.licenceGroup === 'group-2')
  );
}

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const dvla = d.dvla || ({} as Partial<AssessmentData['dvla']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(dvla.licenceGroup ?? '');
    if (!val) missingItems.push('Driving licence group');
    else if (val === 'group-2') {
      rawScore += 1;
      firedRules.push({
        id: 'R-DIAB1-GRP',
        instrument: 'dvla-diab1',
        points: 1,
        band: '',
        category: 'licence',
        description: 'Group 2 (bus/lorry) stricter statutory diabetes standards apply (+1).'
      });
    }
  }
  {
    const val = String(dvla.insulinOrSulphonylurea ?? '');
    if (!val) missingItems.push('Treated with insulin or sulphonylurea/glinide');
    else if (val === 'insulin') {
      rawScore += 1;
      firedRules.push({
        id: 'R-DIAB1-TX',
        instrument: 'dvla-diab1',
        points: 1,
        band: '',
        category: 'treatment',
        description: 'Insulin-treated diabetes \u2014 DVLA notification required (+1).'
      });
    } else if (val === 'sulphonylurea') {
      rawScore += 1;
      firedRules.push({
        id: 'R-DIAB1-TX',
        instrument: 'dvla-diab1',
        points: 1,
        band: '',
        category: 'treatment',
        description: 'Sulphonylurea/glinide therapy \u2014 hypoglycaemia monitoring required (+1).'
      });
    }
  }
  {
    const val = String(dvla.severeHypoPast12Months ?? '');
    if (!val)
      missingItems.push('Severe hypoglycaemia episodes requiring assistance in past 12 months');
    else if (val === 'two-or-more-awake') {
      rawScore += 4;
      firedRules.push({
        id: 'R-DIAB1-HYPO',
        instrument: 'dvla-diab1',
        points: 4,
        band: '',
        category: 'hypoglycaemia',
        description:
          'Two or more episodes of severe hypoglycaemia while awake in 12 months \u2014 MUST NOT DRIVE.'
      });
    } else if (val === 'one-episode') {
      rawScore += 2;
      firedRules.push({
        id: 'R-DIAB1-HYPO',
        instrument: 'dvla-diab1',
        points: 2,
        band: '',
        category: 'hypoglycaemia',
        description:
          'One severe hypoglycaemia episode in past 12 months \u2014 disqualifies Group 2; review Group 1.'
      });
    }
  }
  {
    const val = String(dvla.impairedHypoAwareness ?? '');
    if (!val) missingItems.push('Impaired awareness of hypoglycaemia');
    else if (val === 'yes') {
      rawScore += 4;
      firedRules.push({
        id: 'R-DIAB1-AWARE',
        instrument: 'dvla-diab1',
        points: 4,
        band: '',
        category: 'hypoglycaemia',
        description: 'Impaired hypoglycaemia awareness \u2014 MUST NOT DRIVE until restored.'
      });
    }
  }
  {
    const val = String(dvla.glucoseMonitoringCompliant ?? '');
    if (!val)
      missingItems.push(
        'Checks glucose <=2h before driving and every 2h while driving (or CGM with confirmatory finger-prick)'
      );
    else if (val === 'no' && testingRequired(dvla)) {
      rawScore += 2;
      firedRules.push({
        id: 'R-DIAB1-MON',
        instrument: 'dvla-diab1',
        points: 2,
        band: '',
        category: 'monitoring',
        description:
          'Does not meet statutory blood-glucose testing standard before/during driving (+2).'
      });
    }
  }
  {
    const val = String(dvla.visualOrNeuropathyComplication ?? '');
    if (!val)
      missingItems.push(
        'Diabetic retinopathy/visual-field loss or peripheral neuropathy affecting pedal control'
      );
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-DIAB1-COMP',
        instrument: 'dvla-diab1',
        points: 2,
        band: '',
        category: 'complications',
        description: 'Visual or neuropathic complication affecting safe vehicle control (+2).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
