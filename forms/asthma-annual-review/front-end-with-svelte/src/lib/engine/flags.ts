import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const risk = d.risk || ({} as Partial<AssessmentData['risk']>);
  const care = d.care || ({} as Partial<AssessmentData['care']>);
  const flags: FlaggedIssue[] = [];
  if (risk.sabaOveruse === 'yes') {
    flags.push({
      id: 'F-ASTHMA-SABA-001',
      category: 'saba-overuse',
      priority: 'high',
      description:
        'Excessive SABA reliever use (>=3 canisters/year) \u2014 high risk of fatal asthma attack.',
      suggestedAction:
        'Transition to ICS-formoterol AIR/MART regimen per BTS/NICE/SIGN NG245 and check ICS adherence.'
    });
  }
  if (risk.oralSteroidCourses === 'two-or-more' || risk.edOrHospitalAdmission === 'yes') {
    flags.push({
      id: 'F-ASTHMA-EXAC-001',
      category: 'frequent-exacerbations',
      priority: 'high',
      description: 'Recent severe asthma exacerbation (>=2 OCS courses or hospital/ED attendance).',
      suggestedAction:
        'Arrange urgent senior/specialist severe-asthma assessment and review triggers and comorbidities.'
    });
  }
  if (risk.oralSteroidCourses === 'one' && risk.edOrHospitalAdmission !== 'yes') {
    flags.push({
      id: 'F-ASTHMA-EXAC-002',
      category: 'other',
      priority: 'medium',
      description:
        'One course of oral corticosteroids in the past 12 months: asthma is uncontrolled by NICE NG245.',
      suggestedAction: 'Review triggers, adherence and treatment step.'
    });
  }
  if (care.actionPlanCurrent === 'no' || care.inhalerTechniqueSatisfactory === 'no') {
    flags.push({
      id: 'F-ASTHMA-PAAP-001',
      category: 'missing-action-plan',
      priority: 'medium',
      description: 'Written PAAP missing or inhaler technique unsatisfactory.',
      suggestedAction:
        'Demonstrate inhaler technique with spacer/device check and issue written PAAP today.'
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
