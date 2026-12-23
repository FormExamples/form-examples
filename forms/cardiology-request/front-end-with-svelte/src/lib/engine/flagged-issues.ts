import type { CardiologyRequest, Flag, FlagPriority } from './types.js';
import { missingTriageItems } from './completeness.js';
import { hasTypicalAngina } from './safety-rules.js';

/** Safety flags, independent of the four axes, most urgent first. */
export function detectFlags(d: CardiologyRequest): Flag[] {
  const flags: Flag[] = [];

  if (d.redFlags.suspectedAcs || d.redFlags.troponinStatus === 'elevated') {
    flags.push({
      flagId: 'F-SUSPECTED-ACS-001',
      category: 'suspected-acs',
      priority: 'high',
      description: 'Suspected acute coronary syndrome (red flag or elevated troponin).',
      suggestedAction:
        'Divert to the emergency ACS pathway now; do not wait for a routine cardiology clinic.'
    });
  }
  if (d.redFlags.exertionalSyncope) {
    flags.push({
      flagId: 'F-EXERTIONAL-SYNCOPE-001',
      category: 'exertional-syncope',
      priority: 'high',
      description: 'Exertional syncope reported.',
      suggestedAction:
        'Arrange urgent assessment for a structural or arrhythmic cause; advise driving and activity precautions.'
    });
  }
  if (d.redFlags.newOnsetHeartFailure) {
    flags.push({
      flagId: 'F-NEW-ONSET-HEART-FAILURE-001',
      category: 'new-onset-heart-failure',
      priority: 'high',
      description: 'New-onset heart failure reported.',
      suggestedAction:
        'Arrange urgent assessment per NICE NG106; check BNP / NT-proBNP and arrange echocardiography.'
    });
  }
  if (hasTypicalAngina(d)) {
    flags.push({
      flagId: 'F-RED-FLAG-CHEST-PAIN-001',
      category: 'red-flag-chest-pain',
      priority: 'medium',
      description: 'Typical-angina chest pain reported.',
      suggestedAction: 'Expedite rapid-access chest-pain assessment (NICE CG95).'
    });
  }
  if (d.request.referralReason === '') {
    flags.push({
      flagId: 'F-MISSING-REASON-001',
      category: 'missing-reason',
      priority: 'medium',
      description: 'No referral reason recorded.',
      suggestedAction: 'Query the referrer for the primary reason for referral before vetting.'
    });
  }
  if (d.request.clinicalQuestion.trim() === '') {
    flags.push({
      flagId: 'F-MISSING-CLINICAL-QUESTION-001',
      category: 'missing-clinical-question',
      priority: 'medium',
      description: 'No specific clinical question recorded.',
      suggestedAction:
        'Query the referrer for the specific question the cardiology team should answer.'
    });
  }
  const missing = missingTriageItems(d);
  if (missing.length > 0) {
    flags.push({
      flagId: 'F-INCOMPLETE-SCREEN-001',
      category: 'other',
      priority: 'medium',
      description: `Safety screen incomplete: ${missing.join(', ')} not answered.`,
      suggestedAction: 'Answer these before treating the referral as safe or routine.'
    });
  }
  if (d.request.referralReason === 'abnormal-ecg' && !d.redFlags.ecgDone) {
    flags.push({
      flagId: 'F-ECG-NOT-RECORDED-001',
      category: 'other',
      priority: 'low',
      description:
        'Referral reason is an abnormal ECG but no resting ECG is recorded as performed.',
      suggestedAction: 'Attach the ECG or its findings to support vetting.'
    });
  }

  const order: Record<FlagPriority, number> = { high: 0, medium: 1, low: 2 };
  return flags.sort((a, b) => order[a.priority] - order[b.priority]);
}
