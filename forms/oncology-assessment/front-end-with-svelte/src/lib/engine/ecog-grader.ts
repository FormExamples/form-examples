import type { AssessmentData, ECOGGrade, FiredRule } from './types';
import { recordedGrades } from './ecog-rules';

/**
 * Pure function: the ECOG grade that the clinician recorded, or null when neither
 * ECOG question is answered. When the two answers differ, the higher grade is used
 * and a flag asks for them to be checked.
 */
export function calculateECOG(data: AssessmentData): {
  ecogGrade: ECOGGrade | null;
  firedRules: FiredRule[];
} {
  const firedRules = recordedGrades(data);
  const ecogGrade =
    firedRules.length === 0 ? null : (Math.max(...firedRules.map((r) => r.grade)) as ECOGGrade);
  return { ecogGrade, firedRules };
}
