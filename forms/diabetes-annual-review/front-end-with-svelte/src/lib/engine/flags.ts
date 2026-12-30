import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const glycaemia = d.glycaemia || ({} as Partial<AssessmentData['glycaemia']>);
  const cardiorenal = d.cardiorenal || ({} as Partial<AssessmentData['cardiorenal']>);
  const screening = d.screening || ({} as Partial<AssessmentData['screening']>);
  const flags: FlaggedIssue[] = [];
  if (screening.footRiskStatus === 'active-ulcer') {
    flags.push({
      id: 'F-DM-FOOT-001',
      category: 'active-foot-disease',
      priority: 'high',
      description: 'Active diabetic foot ulcer or suspected Charcot foot.',
      suggestedAction:
        'Refer to multidisciplinary diabetic foot service within 1 working day (NICE NG19).'
    });
  }
  if (glycaemia.severeHypoglycaemia === 'yes') {
    flags.push({
      id: 'F-DM-HYPO-001',
      category: 'severe-hypoglycaemia',
      priority: 'high',
      description:
        'Severe hypoglycaemia or impaired awareness \u2014 driving (DVLA) and treatment-deintensification risk.',
      suggestedAction:
        'Review insulin/sulfonylurea regimen, provide glucagon/CGM education, and advise on DVLA driving rules.'
    });
  }
  if (cardiorenal.albuminuriaPresent === 'yes') {
    flags.push({
      id: 'F-DM-RENAL-001',
      category: 'diabetic-kidney-disease',
      priority: 'medium',
      description: 'Albuminuria or declining renal function detected.',
      suggestedAction:
        'Optimize ACEi/ARB and SGLT2 inhibitor therapy and repeat eGFR/uACR per NICE NG203.'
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
