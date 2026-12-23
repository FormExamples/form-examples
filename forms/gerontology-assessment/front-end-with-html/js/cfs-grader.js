import { recordedCFS } from './cfs-rules.js';
import { detectAdditionalFlags } from './flagged-issues.js';

/**
 * Pure function: the Clinical Frailty Scale score the clinician recorded, or null when it
 * is not recorded.
 */
function calculateCFS(data) {
  const firedRules = recordedCFS(data);
  return { cfsScore: firedRules[0]?.score ?? null, firedRules };
}

/**
 * Full grading entry point: the recorded CFS score and the safety flags, assembled into the
 * complete `GradingResult` that both the wizard report and the dashboard rows are derived
 * from.
 */
function gradeAssessment(data) {
  return {
    ...calculateCFS(data),
    additionalFlags: detectAdditionalFlags(data),
    timestamp: new Date().toISOString()
  };
}

export { calculateCFS, gradeAssessment };
