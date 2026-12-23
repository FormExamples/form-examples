import { MRC_STATEMENTS } from './types.js';

const GRADES = [1, 2, 3, 4, 5];

/**
 * One rule for each published MRC statement. The grade is the statement the patient chose.
 * Test results, diagnoses and treatment never change it: they raise flags instead.
 */
const mrcRules = GRADES.map((grade) => ({
  id: `MRC-GRADE-${grade}`,
  system: 'Dyspnoea',
  description: MRC_STATEMENTS[grade],
  grade,
  evaluate: (d) => d.dyspnoeaAssessment.mrcGrade === String(grade)
}));

export { mrcRules };
