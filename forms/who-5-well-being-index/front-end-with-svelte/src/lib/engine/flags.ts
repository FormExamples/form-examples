import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'likely-depression-screen') {
    flags.push({
      id: 'F-WHO5-DEP-001',
      category: 'depression-screening-positive',
      priority: 'high',
      description:
        'WHO-5 percentage score <= 28% (raw <= 7) \u2014 high sensitivity screen for clinical depression.',
      suggestedAction:
        'Follow up promptly with a diagnostic depression assessment (PHQ-9) and safety screening.'
    });
  }
  if (riskBand === 'reduced-wellbeing-screen') {
    flags.push({
      id: 'F-WHO5-LOW-001',
      category: 'reduced-wellbeing',
      priority: 'medium',
      description: 'WHO-5 percentage score <= 50% (raw <= 12) indicates poor subjective wellbeing.',
      suggestedAction:
        'Discuss stressors, lifestyle, and mental-health support options; repeat WHO-5 to track change (>=10% change is clinically significant).'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing scored item(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction: 'Complete all scored items and re-evaluate.'
    });
  }
  return flags;
}
