import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    correctedNa: number | null;
    calcOsm: number | null;
    osmGap: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.osmGap !== null && ev.osmGap > 10) {
    flags.push({
      id: 'F-OSM-GAP-001',
      category: 'elevated-osmolar-gap',
      priority: 'high',
      description: `Elevated osmolar gap (${ev.osmGap} mOsm/kg > 10) — suspect unmeasured osmoles (toxic alcohols: methanol, ethylene glycol, isopropanol, ethanol, mannitol).`,
      suggestedAction:
        'Obtain urgent toxicology/ethanol level, venous blood gas/anion gap, and consult toxicology/ICU immediately.'
    });
  }
  if (ev.correctedNa !== null && (ev.correctedNa < 125 || ev.correctedNa > 155)) {
    flags.push({
      id: 'F-NA-CRIT-001',
      category: 'severe-dysnatraemia',
      priority: 'high',
      description: `Severe dysnatraemia (corrected Na+ ${ev.correctedNa} mmol/L) — risk of cerebral oedema or osmotic demyelination.`,
      suggestedAction:
        'Limit sodium correction rate (<= 8 mmol/L per 24 hours in chronic dysnatraemia) with frequent electrolyte monitoring.'
    });
  }
  if (ev.calcOsm !== null && ev.calcOsm > 320) {
    flags.push({
      id: 'F-OSM-HHS-001',
      category: 'hyperosmolar-state',
      priority: 'high',
      description: `Marked hyperosmolality (${ev.calcOsm} mOsm/kg > 320) — meets Hyperosmolar Hyperglycaemic State (HHS) osmolality criterion.`,
      suggestedAction: 'Initiate HHS fluid resuscitation and senior medical/ICU management.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing lab input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide Na+, glucose, urea, and measured osmolality.'
    });
  }
  return flags;
}
