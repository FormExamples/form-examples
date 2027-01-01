import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    predEquivMg: number | null;
    predEquivExact: number | null;
    durationWeeks: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  const prolonged =
    ev.predEquivMg !== null &&
    ev.durationWeeks !== null &&
    ev.predEquivMg >= 5 &&
    ev.durationWeeks >= 4;
  const highDose =
    ev.predEquivExact !== null &&
    ev.durationWeeks !== null &&
    ev.predEquivExact >= 40 &&
    ev.durationWeeks > 1;
  if (prolonged || highDose) {
    const criterion = prolonged ? '>= 4 weeks at >= 5 mg/day' : 'More than 1 week at >= 40 mg/day';
    flags.push({
      id: 'F-STR-HPA-001',
      category: 'adrenal-suppression-steroid-card',
      priority: 'high',
      description: `${criterion} prednisolone equivalent (${ev.predEquivMg} mg/day for ${ev.durationWeeks} weeks) — high risk of HPA-axis adrenal suppression (NHS Steroid Emergency Card criterion).`,
      suggestedAction:
        'Do NOT stop abruptly; taper gradually, issue NHS Steroid Emergency Card, counsel on Sick Day Rules, and assess bone protection (DEXA/bisphosphonate).'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing corticosteroid input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide corticosteroid agent, daily dose (mg), and duration (weeks).'
    });
  }
  return flags;
}
