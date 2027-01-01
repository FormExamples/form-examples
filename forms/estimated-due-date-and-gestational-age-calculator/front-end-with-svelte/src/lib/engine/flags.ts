import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    gaWeeks: number | null;
    gaRemDays: number | null;
    eddIso: string;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'post-term-induction-review') {
    flags.push({
      id: 'F-EDD-POST-001',
      category: 'post-term-pregnancy-alert',
      priority: 'high',
      description: `Gestational age ${ev.gaWeeks}w+${ev.gaRemDays}d (>= 41 weeks) — increased stillbirth and meconium risk (NICE NG207).`,
      suggestedAction:
        'Offer membrane sweeping and discuss induction of labour (41+0 to 42+0 weeks) with fetal surveillance.'
    });
  }
  if (ev.missingItems.some((item) => item.startsWith('LMP '))) {
    flags.push({
      id: 'F-EDD-DATES-001',
      category: 'other',
      priority: 'medium',
      description:
        'The LMP and assessment dates cannot describe a current pregnancy, so no gestational age or due date is given.',
      suggestedAction:
        'Check both dates, and date the pregnancy by ultrasound if the LMP is uncertain.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing pregnancy-dating input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide LMP date, assessment date, and typical cycle length (days).'
    });
  }
  return flags;
}
