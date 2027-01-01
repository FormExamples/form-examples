import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateSafeguarding } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateSafeguarding>,
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.immediateDanger === 'yes') {
    flags.push({
      id: 'F-SG-EMERGENCY-001',
      category: 'immediate-danger',
      priority: 'high',
      description: 'Adult is at immediate risk of serious harm.',
      suggestedAction:
        'Call 999 (police/ambulance) immediately and ensure immediate safety before completing administrative referral.'
    });
  }
  if (ev.suspectedCrime === 'yes') {
    flags.push({
      id: 'F-SG-CRIME-001',
      category: 'suspected-criminal-offence',
      priority: 'high',
      description:
        'Potential criminal offence (assault, financial exploitation, modern slavery, or wilful neglect) suspected.',
      suggestedAction:
        'Report to police and preserve evidence without alerting an alleged perpetrator.'
    });
  }
  if (ev.othersAtRisk === 'yes') {
    flags.push({
      id: 'F-SG-OTHERS-001',
      category: 'other',
      priority: 'high',
      description: 'Other adults or children are at risk of harm.',
      suggestedAction:
        "Share information with the Local Authority safeguarding team today; make a children's safeguarding referral if a child may be at risk."
    });
  }
  if (ev.coercionOrDuress === 'yes') {
    flags.push({
      id: 'F-SG-COERCION-001',
      category: 'other',
      priority: 'high',
      description: 'Coercion, undue influence or duress is suspected.',
      suggestedAction:
        'Speak with the adult alone and safely, and consider domestic abuse (MARAC) and legal safeguarding routes.'
    });
  }
  if (
    ev.adultConsentGiven === 'no' &&
    (ev.othersAtRisk === 'yes' || ev.coercionOrDuress === 'yes' || ev.suspectedCrime === 'yes')
  ) {
    flags.push({
      id: 'F-SG-OVERRIDE-001',
      category: 'public-interest-override',
      priority: 'high',
      description:
        'Adult has not consented, but vital/public-interest override criteria apply (others at risk, coercion, or crime).',
      suggestedAction:
        'Share information proportionately with Local Authority Safeguarding and document the override rationale.'
    });
  } else if (ev.adultConsentGiven === 'no' && riskBand === 'section-42-referral') {
    flags.push({
      id: 'F-SG-CONSENT-001',
      category: 'consent-discussion-needed',
      priority: 'medium',
      description: 'Adult has not consented to referral and no override factor is recorded.',
      suggestedAction:
        'Discuss concerns transparently (Making Safeguarding Personal), check mental capacity, and seek safeguarding lead advice.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing safeguarding item(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction: 'Complete all Care Act s.42 threshold, immediate-risk, and consent checks.'
    });
  }
  return flags;
}
