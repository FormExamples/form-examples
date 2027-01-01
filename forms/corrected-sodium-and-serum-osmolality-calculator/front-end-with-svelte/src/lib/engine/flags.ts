import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    correctedNa: number | null;
    calcOsm: number | null;
    osmGap: number | null;
    correctedNaExact: number | null;
    calcOsmExact: number | null;
    osmGapExact: number | null;
    glucose: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.glucose !== null && ev.glucose < 4) {
    flags.push({
      id: 'F-GLU-HYPO-001',
      category: 'other',
      priority: 'high',
      description: `Hypoglycaemia (glucose ${ev.glucose} mmol/L < 4.0).`,
      suggestedAction:
        'Treat now under the local hypoglycaemia protocol and recheck glucose after 10 to 15 minutes.'
    });
  }
  if (ev.osmGapExact !== null && ev.osmGapExact > 10) {
    flags.push({
      id: 'F-OSM-GAP-001',
      category: 'elevated-osmolar-gap',
      priority: 'high',
      description: `Elevated osmolar gap (${ev.osmGap} mOsm/kg > 10) — suspect unmeasured osmoles (toxic alcohols: methanol, ethylene glycol, isopropanol, ethanol, mannitol).`,
      suggestedAction:
        'Obtain urgent toxicology/ethanol level, venous blood gas/anion gap, and consult toxicology/ICU immediately.'
    });
  }
  if (ev.correctedNaExact !== null && (ev.correctedNaExact < 125 || ev.correctedNaExact > 155)) {
    flags.push({
      id: 'F-NA-CRIT-001',
      category: 'severe-dysnatraemia',
      priority: 'high',
      description: `Severe dysnatraemia (corrected Na+ ${ev.correctedNa} mmol/L) — risk of cerebral oedema or osmotic demyelination.`,
      suggestedAction:
        'Limit sodium correction rate (<= 8 mmol/L per 24 hours in chronic dysnatraemia) with frequent electrolyte monitoring.'
    });
  }
  if (ev.calcOsmExact !== null && ev.calcOsmExact >= 320) {
    flags.push({
      id: 'F-OSM-HHS-001',
      category: 'hyperosmolar-state',
      priority: 'high',
      description: `Marked hyperosmolality (${ev.calcOsm} mOsm/kg >= 320) — meets Hyperosmolar Hyperglycaemic State (HHS) osmolality criterion.`,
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
