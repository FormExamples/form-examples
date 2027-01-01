import type { AssessmentData, GradingResult } from './types.js';

import { evaluateElectrolytes } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateElectrolytes(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  const na = ev.correctedNaExact;
  const osm = ev.calcOsmExact;
  const gap = ev.osmGapExact;
  const hypoglycaemia = ev.glucose !== null && ev.glucose < 4;

  if (na !== null) {
    if ((gap !== null && gap > 10) || na < 125 || na > 155 || (osm !== null && osm >= 320)) {
      riskBand = 'critical-dysnatraemia-or-osmolar-gap';
      recommendedAction =
        'Critical electrolyte or osmolar abnormality — initiate urgent senior medical/toxicology/ICU management with strict correction-rate guardrails.';
    } else if (na < 135 || na > 145 || (osm !== null && (osm < 275 || osm > 295))) {
      riskBand = 'abnormal-sodium-or-osmolality';
      recommendedAction =
        'Mild-to-moderate dysnatraemia or osmolality abnormality — evaluate volume status, glucose control, and urine osmolality/sodium.';
    } else if (complete && !hypoglycaemia) {
      riskBand = 'normal-electrolytes-and-osmolality';
      recommendedAction =
        'Corrected sodium (135–145 mmol/L), calculated osmolality (275–295 mOsm/kg), and osmolar gap (<= 10) are within normal reference ranges.';
    }
  }
  if (hypoglycaemia && riskBand === '') {
    recommendedAction =
      'Hypoglycaemia (glucose below 4.0 mmol/L) — treat now under the local hypoglycaemia protocol and recheck; no normal classification is given.';
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.correctedNa,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}
