import type { AssessmentData, CFSScore, FiredRule, GradingResult } from './types';
import { recordedCFS } from './cfs-rules';
import { detectAdditionalFlags } from './flagged-issues';

/**
 * Pure function: the Clinical Frailty Scale score the clinician recorded, or null when it
 * is not recorded.
 */
export function calculateCFS(data: AssessmentData): {
  cfsScore: CFSScore | null;
  firedRules: FiredRule[];
} {
  const firedRules = recordedCFS(data);
  return { cfsScore: firedRules[0]?.score ?? null, firedRules };
}

/**
 * Full grading entry point: the recorded CFS score and the safety flags, assembled into the
 * complete `GradingResult` that both the wizard report and the dashboard rows are derived
 * from.
 */
export function gradeAssessment(data: AssessmentData): GradingResult {
  return {
    ...calculateCFS(data),
    additionalFlags: detectAdditionalFlags(data),
    timestamp: new Date().toISOString()
  };
}
