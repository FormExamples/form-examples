import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateCSpine } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateCSpine>,
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.paraesthesias === 'yes') {
    flags.push({
      id: 'F-CCR-NEURO-001',
      category: 'neurological-deficit',
      priority: 'high',
      description: 'Extremity paraesthesias reported — possible spinal cord or nerve-root injury.',
      suggestedAction:
        'Maintain full spinal precautions, perform complete neurological exam, and arrange urgent CT cervical spine (and MRI if cord injury suspected).'
    });
  }
  if (riskBand === 'imaging-indicated') {
    flags.push({
      id: 'F-CCR-IMAGE-001',
      category: 'cervical-imaging-required',
      priority: 'high',
      description: 'Canadian C-Spine Rule indicates cervical spine imaging is required.',
      suggestedAction:
        'Maintain cervical spine immobilization and obtain CT cervical spine (or radiographs per local NICE NG41 pathway).'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing Canadian C-Spine Rule item(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction:
        'Do not clear cervical spine until all required high-risk, low-risk, and rotation criteria are assessed.'
    });
  }
  return flags;
}
