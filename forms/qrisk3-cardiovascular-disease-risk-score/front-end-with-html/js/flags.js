import { eligibilityReasons, missingItems } from './grader.js';

// Flags about the recorded inputs, per spec §5. None depends on a risk result, and
// none gives treatment advice. Rows mirror the
// `qrisk3_cardiovascular_disease_risk_score_grade_flag` SQL table.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').FlaggedIssue} FlaggedIssue
 */

/**
 * @param {AssessmentData} data
 * @returns {FlaggedIssue[]}
 */
function detectFlaggedIssues(data) {
  /** @type {FlaggedIssue[]} */
  const flags = [];
  const { cholesterolHdlRatio, systolicBloodPressure } = data.cardiometabolic;

  // QRISK3 is not valid for this patient
  const reasons = eligibilityReasons(data);
  if (reasons.length > 0) {
    flags.push({
      id: 'F-NOT-ELIGIBLE-001',
      category: 'not-eligible',
      priority: 'high',
      description: `QRISK3 is not valid for this patient: ${reasons.join(', ')}`,
      suggestedAction:
        'Do not use a QRISK3 result. Assess by the appropriate pathway (secondary prevention, FH specialist review, or age-appropriate assessment).'
    });
  }

  if (cholesterolHdlRatio === null) {
    flags.push({
      id: 'F-MISSING-CHOLESTEROL-001',
      category: 'missing-cholesterol',
      priority: 'medium',
      description: 'Total-cholesterol : HDL ratio not recorded',
      suggestedAction: 'Obtain a lipid profile (non-fasting).'
    });
  }

  // Only for a patient who may still need a QRISK3 result
  const missing = missingItems(data);
  if (reasons.length === 0 && missing.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-ASSESSMENT-001',
      category: 'incomplete-assessment',
      priority: 'medium',
      description: `Still needed for QRISK3: ${missing.join(', ')}`,
      suggestedAction: 'Record the missing items before using the QRISK3 calculator at https://qrisk.org.'
    });
  }

  if (systolicBloodPressure !== null && systolicBloodPressure >= 180) {
    flags.push({
      id: 'F-SEVERE-HYPERTENSION-001',
      category: 'severe-hypertension',
      priority: 'medium',
      description: `Systolic blood pressure ${systolicBloodPressure} mmHg at or above 180 mmHg — severe hypertension`,
      suggestedAction:
        'Review blood pressure independently of the CVD score; investigate and manage per hypertension guidance.'
    });
  }

  // Sort: high > medium > low.
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}

export { detectFlaggedIssues };
