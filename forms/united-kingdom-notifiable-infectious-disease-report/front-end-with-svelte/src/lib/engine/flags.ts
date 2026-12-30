import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const noids = d.noids || ({} as Partial<AssessmentData['noids']>);
  const flags: FlaggedIssue[] = [];
  if (noids.diseaseUrgency === 'urgent-phone') {
    flags.push({
      id: 'F-NOIDS-PHONE-001',
      category: 'urgent-hpt-telephone',
      priority: 'high',
      description:
        'High-consequence / urgent notifiable disease \u2014 telephone UKHSA Health Protection Team immediately on clinical suspicion (do not wait for lab confirmation).',
      suggestedAction:
        'Call local UKHSA HPT now for post-exposure prophylaxis (PEP) and contact-tracing guidance.'
    });
  }
  if (
    noids.isolationImplemented === 'no' &&
    noids.diseaseUrgency !== 'not-notifiable' &&
    noids.diseaseUrgency !== ''
  ) {
    flags.push({
      id: 'F-NOIDS-IPC-001',
      category: 'isolation-breach-risk',
      priority: 'high',
      description:
        'Suspected notifiable infectious disease without infection-control isolation/PPE in place.',
      suggestedAction:
        'Isolate patient immediately per airborne/droplet/contact precautions and notify IPC.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing scored item(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Complete all scored items and re-evaluate.'
    });
  }
  return flags;
}
