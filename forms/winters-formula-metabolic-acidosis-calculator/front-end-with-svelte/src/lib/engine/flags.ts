import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    expectedPaco2: number | null;
    low: number | null;
    high: number | null;
    actualPaco2: number | null;
    notAcidotic: boolean;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'concomitant-respiratory-acidosis') {
    flags.push({
      id: 'F-WINT-VENT-001',
      category: 'ventilatory-failure-alert',
      priority: 'high',
      description: `Measured PaCO2 (${ev.actualPaco2} mmHg) exceeds Winter's upper limit (${ev.high} mmHg) — inadequate respiratory compensation / impending ventilatory fatigue.`,
      suggestedAction:
        'Assess airway, respiratory effort, and need for urgent non-invasive or invasive ventilatory support.'
    });
  }
  if (ev.notAcidotic && ev.actualPaco2 !== null && ev.actualPaco2 > 45) {
    flags.push({
      id: 'F-WINT-HYPERCAPNIA-001',
      category: 'ventilatory-failure-alert',
      priority: 'high',
      description: `PaCO2 ${ev.actualPaco2} mmHg is raised (above 45) without a metabolic acidosis: possible respiratory failure.`,
      suggestedAction:
        'Assess airway, breathing and conscious level and interpret the blood gas with pH.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing ABG input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide serum HCO3- (mmol/L) and measured PaCO2 (mmHg).'
    });
  }
  return flags;
}
