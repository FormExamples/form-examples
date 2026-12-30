import type { AssessmentData, FiredRule } from './types.js';

// Canadian C-Spine Rule (Stiell et al., JAMA 2001) three-step branching tree.
export function evaluateCSpine(data: Partial<AssessmentData>) {
  const d = data || {};
  const high = d.highRisk || ({} as Partial<AssessmentData['highRisk']>);
  const low = d.lowRisk || ({} as Partial<AssessmentData['lowRisk']>);
  const rom = d.rotation || ({} as Partial<AssessmentData['rotation']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const highChecks: [keyof AssessmentData['highRisk'], string, string][] = [
    ['age65OrOlder', 'R-CCR-HIGH-AGE', 'Age >= 65 years (high-risk factor)'],
    ['dangerousMechanism', 'R-CCR-HIGH-MECH', 'Dangerous mechanism of injury (high-risk factor)'],
    [
      'paraesthesiasInExtremities',
      'R-CCR-HIGH-PARA',
      'Paraesthesias in extremities (high-risk factor)'
    ]
  ];
  let highRiskCount = 0;
  for (const [k, rid, desc] of highChecks) {
    if (!high[k]) missingItems.push(desc);
    else if (high[k] === 'yes') {
      highRiskCount += 1;
      firedRules.push({
        id: rid,
        instrument: 'high-risk-factor',
        points: 2,
        band: 'imaging-indicated',
        category: 'high-risk',
        description: desc
      });
    }
  }

  const lowChecks: [keyof AssessmentData['lowRisk'], string, string][] = [
    ['simpleRearEndMvc', 'R-CCR-LOW-MVC', 'Simple rear-end MVC'],
    ['sittingPositionInEd', 'R-CCR-LOW-SIT', 'Sitting position in ED'],
    ['ambulatoryAtAnyTime', 'R-CCR-LOW-AMB', 'Ambulatory at any time'],
    ['delayedOnsetNeckPain', 'R-CCR-LOW-DELAY', 'Delayed onset of neck pain'],
    ['absenceMidlineTenderness', 'R-CCR-LOW-MIDLINE', 'Absence of midline C-spine tenderness']
  ];
  let lowRiskPresent = 0;
  let lowMissing = 0;
  for (const [k, rid, desc] of lowChecks) {
    if (!low[k]) {
      lowMissing += 1;
      if (highRiskCount === 0) missingItems.push(desc);
    } else if (low[k] === 'yes') {
      lowRiskPresent += 1;
      firedRules.push({
        id: rid,
        instrument: 'low-risk-factor',
        points: 0,
        band: 'no-imaging-indicated',
        category: 'low-risk',
        description: `Low-risk factor allowing ROM assessment: ${desc}.`
      });
    }
  }

  if (highRiskCount === 0 && lowRiskPresent > 0) {
    if (!rom.canRotate45Degrees) missingItems.push('active 45-degree neck rotation left and right');
    else if (rom.canRotate45Degrees === 'no') {
      firedRules.push({
        id: 'R-CCR-ROM-FAIL',
        instrument: 'range-of-motion',
        points: 1,
        band: 'imaging-indicated',
        category: 'rotation',
        description: 'Unable to actively rotate neck 45 degrees left and right.'
      });
    }
  }

  return {
    highRiskCount,
    lowRiskPresent,
    lowMissing,
    canRotate45Degrees: rom.canRotate45Degrees,
    paraesthesias: high.paraesthesiasInExtremities,
    firedRules,
    missingItems
  };
}
