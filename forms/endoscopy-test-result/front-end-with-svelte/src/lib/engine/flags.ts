import type { AssessmentData, TestResultFlag } from './types.js';
import { hasCriticalFinding, missingRequired } from './rules.js';

export function detectFlags(r: Partial<AssessmentData>): TestResultFlag[] {
  const flags: TestResultFlag[] = [];
  const missing = missingRequired(r);

  if (hasCriticalFinding(r)) {
    flags.push({
      flagId: 'F-CRITICAL-001',
      category: 'critical-result-alert',
      priority: 'high',
      description:
        'Critical endoscopic finding (suspected malignancy, perforation, or active GI bleeding).',
      suggestedAction:
        'Escalate immediately to the referring team and initiate emergency management.'
    });
    if (!r.criticalResultCommunicated) {
      flags.push({
        flagId: 'F-CRITICAL-UNCOMM-001',
        category: 'critical-result-alert',
        priority: 'high',
        description:
          'Critical finding has not yet been documented as communicated to the clinical team.',
        suggestedAction: 'Contact the responsible clinician now and document name, date, and time.'
      });
    }
  }

  if (r.strictureFound && !hasCriticalFinding(r)) {
    flags.push({
      flagId: 'F-STRICTURE-ACTION-001',
      category: 'abnormal-requiring-action',
      priority: 'high',
      description: 'Luminal stricture or obstruction identified during endoscopy.',
      suggestedAction:
        'Arrange urgent gastroenterology/surgical review and therapeutic dilatation or stenting pathway.'
    });
  }
  if (r.barrettsOesophagus || r.varicesFound) {
    flags.push({
      flagId: 'F-SURVEILLANCE-001',
      category: 'urgent-referral',
      priority: 'medium',
      description:
        'Barrett oesophagus or GI varices documented — structured surveillance or prophylaxis required.',
      suggestedAction: 'Enrol in BSG surveillance or portal-hypertension prophylaxis pathway.'
    });
  }

  if (r.preparationQuality === 'poor') {
    flags.push({
      flagId: 'F-ADEQUACY-001',
      category: 'inadequate-technique',
      priority: 'medium',
      description: 'Examination adequacy is limited or non-diagnostic.',
      suggestedAction: 'Consider a repeat or alternative examination to obtain diagnostic views.'
    });
  }

  if (missing.length > 0) {
    flags.push({
      flagId: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing mandatory report section(s): ${missing.join(', ')}.`,
      suggestedAction: 'Complete all mandatory fields before final sign-off.'
    });
  }

  return flags;
}
