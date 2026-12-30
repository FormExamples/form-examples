import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    rassScore: number | null;
    targetStatus: string;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.rassScore !== null && ev.rassScore >= 2) {
    flags.push({
      id: 'F-RASS-AGIT-001',
      category: 'acute-agitation-safety',
      priority: 'high',
      description: `RASS +${ev.rassScore} — acute agitation with risk of self-extubation, line removal, or harm.`,
      suggestedAction:
        'Ensure patient/staff safety, assess reversible causes (pain, hypoxia, delirium, urinary retention), and notify ICU clinician.'
    });
  }
  if (ev.rassScore !== null && ev.rassScore <= -4) {
    flags.push({
      id: 'F-RASS-DEEP-001',
      category: 'deep-sedation-alert',
      priority: 'high',
      description: `RASS ${ev.rassScore} — deep sedation or unarousable; patient is unable to be assessed (UTA) for CAM-ICU delirium.`,
      suggestedAction:
        'Review sedative infusion indication and neurological status; consider daily sedation interruption if clinically safe.'
    });
  }
  if (ev.targetStatus === 'off-target') {
    flags.push({
      id: 'F-RASS-TARGET-001',
      category: 'off-sedation-target',
      priority: 'medium',
      description: 'Observed RASS is outside the prescribed sedation target range.',
      suggestedAction:
        'Titrate analgesia/sedation per ICU protocol and reassess RASS within 30 minutes.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing RASS item(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Record observed RASS level and target alignment.'
    });
  }
  return flags;
}
