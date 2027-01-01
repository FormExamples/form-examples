import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateAda } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateAda>,
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.undueHardshipClaimed === 'yes') {
    flags.push({
      id: 'F-ADA-HARDSHIP-001',
      category: 'undue-hardship-review',
      priority: 'high',
      description:
        'Undue hardship asserted — high EEOC scrutiny applies; alternative effective accommodations must be explored.',
      suggestedAction:
        'Escalate to ADA Coordinator / Employment Counsel and propose effective alternative accommodations.'
    });
  }
  if (ev.confidentialFileSeparated === 'no') {
    flags.push({
      id: 'F-ADA-CONFID-001',
      category: 'medical-confidentiality-risk',
      priority: 'high',
      description:
        'ADA 42 U.S.C. 12112(d)(3) requires medical documentation to be stored separately from general personnel files.',
      suggestedAction:
        'Move all medical records to a restricted-access confidential medical file immediately.'
    });
  }
  if (ev.interactiveDialogueHeld === 'no') {
    flags.push({
      id: 'F-ADA-DIALOGUE-001',
      category: 'interactive-process-required',
      priority: 'medium',
      description: 'Interactive dialogue with the employee has not yet occurred.',
      suggestedAction:
        'Schedule good-faith interactive meeting promptly to identify effective accommodations.'
    });
  }
  if (ev.affectsEssentialFunctions === 'no') {
    flags.push({
      id: 'F-ADA-NEXUS-001',
      category: 'interactive-process-required',
      priority: 'medium',
      description:
        'No work-related nexus reported: the limitation is said not to affect essential job functions or equal benefits of employment.',
      suggestedAction:
        'Clarify with the employee through the interactive process and involve the ADA Coordinator before any decision.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing ADA accommodation field(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction:
        'Complete functional limitation, requested accommodation, and interactive-process review fields.'
    });
  }
  return flags;
}
