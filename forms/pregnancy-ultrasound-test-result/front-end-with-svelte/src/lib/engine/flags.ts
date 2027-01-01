import type { AssessmentData, TestResultFlag } from './types.js';
import { hasCriticalFinding, inadequacy, missingRequired } from './rules.js';

export function detectFlags(r: Partial<AssessmentData>): TestResultFlag[] {
  const flags: TestResultFlag[] = [];
  const missing = missingRequired(r);

  if (hasCriticalFinding(r)) {
    flags.push({
      flagId: 'F-CRITICAL-001',
      category: 'critical-result-alert',
      priority: 'high',
      description:
        'Critical obstetric ultrasound finding (suspected ectopic pregnancy, absent fetal cardiac activity, vasa praevia, or absent/reversed end-diastolic Doppler flow).',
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

  if (r.fetalGrowthRestriction || r.oligohydramnios) {
    flags.push({
      flagId: 'F-FGR-LIQUOR-001',
      category: 'urgent-referral',
      priority: 'high',
      description:
        'Suspected fetal growth restriction or oligohydramnios requires timely obstetric review.',
      suggestedAction:
        'Arrange urgent obstetric clinic or fetal-medicine assessment with serial Doppler surveillance.'
    });
  }
  if (r.shortenedCervix) {
    flags.push({
      flagId: 'F-PRETERM-RISK-001',
      category: 'abnormal-requiring-action',
      priority: 'medium',
      description: 'Shortened cervical length increases preterm-birth risk.',
      suggestedAction:
        'Refer to preterm-birth prevention clinic for progesterone or cerclage consideration.'
    });
  }

  if (r.placentaPraevia || r.structuralAnomaly) {
    flags.push({
      flagId: 'F-MAJOR-001',
      category: 'urgent-referral',
      priority: 'high',
      description: 'Placenta praevia or a structural fetal anomaly recorded.',
      suggestedAction: 'Arrange obstetric or fetal-medicine review and document the plan.'
    });
  }
  if (r.fetalCount === 0) {
    flags.push({
      flagId: 'F-NOFETUS-001',
      category: 'urgent-referral',
      priority: 'high',
      description: 'No fetus recorded: ectopic pregnancy and pregnancy loss are not excluded.',
      suggestedAction:
        'Arrange early-pregnancy assessment within 48 hours; treat pain, bleeding or collapse as an emergency.'
    });
  }

  if (inadequacy(r).length > 0) {
    flags.push({
      flagId: 'F-ADEQUACY-001',
      category: 'inadequate-technique',
      priority: 'medium',
      description: `Examination adequacy is limited or non-diagnostic (${inadequacy(r).join('; ')}).`,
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
