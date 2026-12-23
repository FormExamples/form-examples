import { recordedGrades } from './ecog-rules.js';

/**
 * Pure function: the ECOG grade that the clinician recorded, or null when neither
 * ECOG question is answered. When the two answers differ, the higher grade is used
 * and a flag asks for them to be checked.
 */
function calculateECOG(data) {
  const firedRules = recordedGrades(data);
  const ecogGrade = firedRules.length === 0 ? null : Math.max(...firedRules.map((r) => r.grade));
  return { ecogGrade, firedRules };
}

export { calculateECOG };
