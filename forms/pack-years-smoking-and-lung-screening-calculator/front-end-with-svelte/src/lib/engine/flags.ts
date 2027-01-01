import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    packYears: number | null;
    contradictory: boolean;
    age: number | null;
    status: string;
    yearsSinceQuit: number | null;
    ldctEligible: boolean;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.ldctEligible) {
    flags.push({
      id: 'F-SMK-LDCT-001',
      category: 'lung-cancer-screening-eligible',
      priority: 'high',
      description: `Meets USPSTF 2021 low-dose CT lung cancer screening criteria (age 50–80, >=20 pack-years, current or quit <=15 years).`,
      suggestedAction:
        'Conduct shared decision-making for annual low-dose CT (LDCT) lung cancer screening.'
    });
  }
  if (ev.status === 'current') {
    flags.push({
      id: 'F-SMK-CESS-001',
      category: 'smoking-cessation-offer',
      priority: 'medium',
      description:
        'Active tobacco smoker — offer evidence-based behavioural support plus NRT, varenicline, or cytisine.',
      suggestedAction:
        'Provide Very Brief Advice (VBA: Ask, Advise, Act) and refer to local smoking cessation service.'
    });
  }
  if (ev.contradictory) {
    flags.push({
      id: 'F-SMK-CONTRA-001',
      category: 'other',
      priority: 'medium',
      description:
        'Smoking status is "never" but cigarettes per day, years smoked or years since quitting are above 0 — no pack-year result or screening eligibility is given.',
      suggestedAction: 'Confirm the smoking history and correct either the status or the amounts.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing smoking-history input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction:
        'Provide age, cigarettes/day, years smoked, years since quitting, and smoking status.'
    });
  }
  return flags;
}
