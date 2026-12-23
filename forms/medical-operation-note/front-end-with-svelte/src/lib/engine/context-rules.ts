import type { FiredRule, OperationNote } from './types.js';

const DESTINATIONS = ['day-case', 'ward', 'pacu', 'enhanced-care', 'hdu', 'icu'];

/**
 * True when the patient went somewhere more intensive than planned. HDU or ICU with
 * no plan recorded counts as unplanned.
 */
export function isUnplannedStepUp(d: OperationNote): boolean {
  const { recoveryDestination: actual, preOpPlannedDestination: planned } = d.postOp;
  if (planned === '') return actual === 'hdu' || actual === 'icu';
  return actual !== '' && DESTINATIONS.indexOf(actual) > DESTINATIONS.indexOf(planned);
}

/** Conversion to open, recovery destination and ASA physical status. */
export function applyContextRules(d: OperationNote): FiredRule[] {
  const fired: FiredRule[] = [];
  if (d.safety.conversionToOpen === 'yes') {
    fired.push({
      ruleId: 'R-CONVERSION-TO-OPEN',
      instrument: 'conversion',
      grade: 'converted',
      band: 'high-risk',
      category: 'approach',
      description: 'Planned minimally-invasive case converted to open'
    });
  }
  if (isUnplannedStepUp(d)) {
    fired.push({
      ruleId: 'R-UNPLANNED-STEP-UP',
      instrument: 'composite',
      grade: 'unplanned',
      band: 'high-risk',
      category: 'disposition',
      description: `Recovery in ${d.postOp.recoveryDestination}, planned ${d.postOp.preOpPlannedDestination || 'destination not recorded'}`
    });
  } else if (d.postOp.recoveryDestination === 'enhanced-care') {
    fired.push({
      ruleId: 'R-PLANNED-ENHANCED-CARE',
      instrument: 'composite',
      grade: 'planned',
      band: 'complicated',
      category: 'disposition',
      description: 'Planned step-up to enhanced care'
    });
  }
  const asa = d.summary.asaPhysicalStatus;
  if (asa !== null && asa >= 3) {
    fired.push({
      ruleId: `R-ASA-${asa}`,
      instrument: 'asa',
      grade: ['III', 'IV', 'V', 'VI'][asa - 3],
      band: asa >= 5 ? 'critical' : asa === 4 ? 'high-risk' : 'complicated',
      category: 'asa',
      description: `ASA physical status ${['III', 'IV', 'V', 'VI'][asa - 3]}`
    });
  }
  return fired;
}
