import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: { totalIronMg: number | null; firedRules: FiredRule[]; missingItems: string[] },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.totalIronMg !== null && ev.totalIronMg > 1000) {
    flags.push({
      id: 'F-GANZ-SPLIT-001',
      category: 'split-infusion-required',
      priority: 'high',
      description: `Total calculated iron deficit (${ev.totalIronMg} mg) exceeds 1,000 mg — exceeds single-dose ceiling for ferric carboxymaltose (max 1,000 mg/week or 20 mg/kg).`,
      suggestedAction:
        'Split administration across >= 2 infusions spaced at least 1 week apart (or verify ferric derisomaltose 20 mg/kg max single dose) and monitor for hypophosphataemia.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing Ganzoni input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide weight (kg), target Hb (g/dL), and actual Hb (g/dL).'
    });
  }
  return flags;
}
