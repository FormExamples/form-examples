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
  // The exclusion criteria are not asked, so a negative result must be confirmed.
  if (riskBand === 'no-imaging-indicated') {
    flags.push({
      id: 'F-CCR-EXCL-001',
      category: 'other',
      priority: 'medium',
      description:
        'Exclusion criteria are not asked. This negative result is valid only if none applies: age under 16, GCS below 15, abnormal vital signs, injury over 48 hours ago, penetrating trauma, acute paralysis, known vertebral disease, previous neck surgery or injury, return visit for this injury, pregnancy.',
      suggestedAction:
        'Confirm that no exclusion criterion applies before clearing the cervical spine; if one does, do not use the rule.'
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
