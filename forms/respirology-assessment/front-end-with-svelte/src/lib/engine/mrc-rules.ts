import type { MRCGrade, MRCRule } from './types';
import { MRC_STATEMENTS } from './utils';

const GRADES: MRCGrade[] = [1, 2, 3, 4, 5];

/**
 * One rule for each published MRC statement. The grade is the statement the patient chose.
 * Test results, diagnoses and treatment never change it: they raise flags instead.
 */
export const mrcRules: MRCRule[] = GRADES.map((grade) => ({
  id: `MRC-GRADE-${grade}`,
  system: 'Dyspnoea',
  description: MRC_STATEMENTS[grade],
  grade,
  evaluate: (d) => d.dyspnoeaAssessment.mrcGrade === String(grade)
}));
