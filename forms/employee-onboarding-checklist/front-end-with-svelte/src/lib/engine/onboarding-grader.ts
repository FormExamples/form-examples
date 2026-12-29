import type { AssessmentData, RiskLevel, FiredRule, GradingResult } from './types';
import { onboardingRules } from './onboarding-rules';
import { detectAdditionalFlags } from './flagged-issues';
import { deriveCompletionStatus } from './utils';

/**
 * Pure function: evaluates all onboarding rules against employee data.
 * Returns completion percentage, status, risk level, and all fired rules.
 */
export function calculateOnboardingGrade(data: AssessmentData): GradingResult {
  const firedRules: FiredRule[] = [];

  for (const rule of onboardingRules) {
    if (rule.evaluate(data)) {
      firedRules.push({
        id: rule.id,
        category: rule.category,
        description: rule.description,
        grade: rule.grade
      });
    }
  }

  // Calculate completion percentage
  const { completed, total } = countCompletedItems(data);
  const completionPercentage = total > 0 ? Math.round((completed / total) * 1000) / 10 : 0;
  const missing = missingRequiredItems(data);
  const complete = missing.length === 0;

  // Derive status from percentage (never 'complete' while any mandatory item is unanswered)
  const rawStatus = deriveCompletionStatus(completionPercentage);
  const completionStatus = !complete && rawStatus === 'complete' ? 'mostly-complete' : rawStatus;

  // Derive overall risk from worst fired rule grade
  const overallRisk = deriveOverallRisk(firedRules, completionPercentage, complete);

  const additionalFlags = detectAdditionalFlags(data);

  return {
    completionPercentage,
    completionStatus,
    overallRisk,
    itemsCompleted: completed,
    itemsTotal: total,
    firedRules,
    additionalFlags,
    timestamp: new Date().toISOString()
  };
}

/** Labels of mandatory onboarding items that are unanswered (`''` or `null`). */
export function missingRequiredItems(data: AssessmentData): string[] {
  const missing: string[] = [];
  const p = data.preEmploymentChecks;
  const oh = data.occupationalHealth;
  const mt = data.mandatoryTraining;
  const reg = data.professionalRegistration;
  const it = data.itSystemsAccess;
  const uid = data.uniformIDBadge;
  const ind = data.inductionProgramme;
  const prob = data.probationSupervision;
  const so = data.signOffCompliance;

  if (!p.dbsCheckStatus) missing.push('DBS check status');
  if (!p.rightToWorkVerified) missing.push('right to work verified');
  if (
    p.referencesReceived === null ||
    p.referencesRequired === null ||
    p.referencesReceived < 0 ||
    p.referencesRequired < 1
  ) {
    missing.push('references count');
  }
  if (!p.referencesSatisfactory) missing.push('references satisfactory');
  if (!p.identityVerified) missing.push('identity verified');

  if (!oh.ohClearanceReceived) missing.push('OH clearance received');
  if (!oh.fitToWork) missing.push('fit to work');
  if (!oh.immunisationStatus) missing.push('immunisation status');

  if (!mt.fireSafetyCompleted) missing.push('fire safety training');
  if (!mt.manualHandlingCompleted) missing.push('manual handling training');
  if (!mt.infectionControlCompleted) missing.push('infection control training');
  if (!mt.safeguardingAdultsCompleted) missing.push('safeguarding adults training');
  if (!mt.safeguardingChildrenCompleted) missing.push('safeguarding children training');
  if (!mt.informationGovernanceCompleted) missing.push('information governance training');
  if (!mt.basicLifeSupportCompleted) missing.push('basic life support training');
  if (!mt.equalityDiversityCompleted) missing.push('equality & diversity training');
  if (!mt.healthSafetyCompleted) missing.push('health & safety training');

  if (reg.registrationRequired !== 'yes' && reg.registrationRequired !== 'no') {
    missing.push('professional registration required');
  } else if (reg.registrationRequired === 'yes' && !reg.registrationVerified) {
    missing.push('professional registration verified');
  }

  if (!it.emailAccountCreated) missing.push('email account created');
  if (!it.networkLoginCreated) missing.push('network login created');
  if (!it.clinicalSystemAccess) missing.push('clinical system access');

  if (!uid.idBadgeIssued) missing.push('ID badge issued');
  if (!uid.accessCardIssued) missing.push('access card issued');

  if (!ind.corporateInductionCompleted) missing.push('corporate induction');
  if (!ind.localInductionCompleted) missing.push('local induction');

  if (!prob.objectivesSet) missing.push('probation objectives set');

  if (!so.confidentialityAgreementSigned) missing.push('confidentiality agreement');
  if (!so.gdprTrainingCompleted) missing.push('GDPR training');
  if (!so.managerSignedOff) missing.push('manager sign-off');

  return missing;
}

/** Count completed checklist items across all sections. */
function countCompletedItems(data: AssessmentData): { completed: number; total: number } {
  let completed = 0;
  let total = 0;

  // Pre-Employment (4 key items)
  total += 4;
  if (data.preEmploymentChecks.dbsCheckStatus === 'cleared') completed++;
  if (data.preEmploymentChecks.rightToWorkVerified === 'yes') completed++;
  if (data.preEmploymentChecks.referencesSatisfactory === 'yes') completed++;
  if (data.preEmploymentChecks.identityVerified === 'yes') completed++;

  // Occupational Health (3 key items)
  total += 3;
  if (data.occupationalHealth.ohClearanceReceived === 'yes') completed++;
  if (data.occupationalHealth.fitToWork === 'yes') completed++;
  if (data.occupationalHealth.immunisationStatus === 'complete') completed++;

  // Mandatory Training (9 key items)
  total += 9;
  if (data.mandatoryTraining.fireSafetyCompleted === 'yes') completed++;
  if (data.mandatoryTraining.manualHandlingCompleted === 'yes') completed++;
  if (data.mandatoryTraining.infectionControlCompleted === 'yes') completed++;
  if (data.mandatoryTraining.safeguardingAdultsCompleted === 'yes') completed++;
  if (data.mandatoryTraining.safeguardingChildrenCompleted === 'yes') completed++;
  if (data.mandatoryTraining.informationGovernanceCompleted === 'yes') completed++;
  if (data.mandatoryTraining.basicLifeSupportCompleted === 'yes') completed++;
  if (data.mandatoryTraining.equalityDiversityCompleted === 'yes') completed++;
  if (data.mandatoryTraining.healthSafetyCompleted === 'yes') completed++;

  // Professional Registration (1 key item, if required)
  if (data.professionalRegistration.registrationRequired === 'yes') {
    total += 1;
    if (data.professionalRegistration.registrationVerified === 'yes') completed++;
  }

  // IT Systems (3 key items)
  total += 3;
  if (data.itSystemsAccess.emailAccountCreated === 'yes') completed++;
  if (data.itSystemsAccess.networkLoginCreated === 'yes') completed++;
  if (data.itSystemsAccess.clinicalSystemAccess === 'yes') completed++;

  // Uniform & ID (2 key items)
  total += 2;
  if (data.uniformIDBadge.idBadgeIssued === 'yes') completed++;
  if (data.uniformIDBadge.accessCardIssued === 'yes') completed++;

  // Induction (2 key items)
  total += 2;
  if (data.inductionProgramme.corporateInductionCompleted === 'yes') completed++;
  if (data.inductionProgramme.localInductionCompleted === 'yes') completed++;

  // Probation (1 key item)
  total += 1;
  if (data.probationSupervision.objectivesSet === 'yes') completed++;

  // Sign-off (3 key items)
  total += 3;
  if (data.signOffCompliance.confidentialityAgreementSigned === 'yes') completed++;
  if (data.signOffCompliance.gdprTrainingCompleted === 'yes') completed++;
  if (data.signOffCompliance.managerSignedOff === 'yes') completed++;

  return { completed, total };
}

/** Derive overall risk from fired rules and completion percentage. */
function deriveOverallRisk(
  firedRules: FiredRule[],
  completionPercentage: number,
  complete = true
): RiskLevel {
  const maxGrade = firedRules.length > 0 ? Math.max(...firedRules.map((r) => r.grade)) : 0;

  // Critical: any grade 4 rule or very low completion
  if (maxGrade >= 4 || completionPercentage < 10) return 'critical';

  // High: any grade 3 rule or low completion
  if (maxGrade >= 3 || completionPercentage < 30) return 'high';

  // Moderate: any grade 2 rule or moderate completion
  if (maxGrade >= 2 || completionPercentage < 70) return 'moderate';

  // Withhold low risk while any mandatory item is unanswered
  if (!complete) return '';

  // Low: grade 1 or no rules fired with high completion
  return 'low';
}
