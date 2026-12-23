import type { AssessmentData } from './types.js';
import { QRISK3_INPUTS, type Qrisk3Input } from './qrisk3-inputs.js';

/** Erectile dysfunction is asked only of men. */
export function inputsFor(data: AssessmentData): Qrisk3Input[] {
  return QRISK3_INPUTS.filter((i) => !i.menOnly || data.identification.sex === 'male');
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** Why QRISK3 is not valid for this patient, in words. */
export function eligibilityReasons(data: AssessmentData): string[] {
  const { hasEstablishedCvd, hasFamilialHypercholesterolaemia } = data.eligibility;
  const { age } = data.identification;
  const reasons: string[] = [];
  if (hasEstablishedCvd === 'yes') reasons.push('established cardiovascular disease');
  if (hasFamilialHypercholesterolaemia === 'yes') reasons.push('familial hypercholesterolaemia');
  if (age !== null && age < 25) reasons.push('age below 25');
  if (age !== null && age > 84) reasons.push('age above 84');
  return reasons;
}

/** What is still unanswered among the eligibility questions and the inputs. */
export function missingItems(data: AssessmentData): string[] {
  const { hasEstablishedCvd, hasFamilialHypercholesterolaemia } = data.eligibility;
  const missing: string[] = [];
  if (hasEstablishedCvd === '') missing.push('established cardiovascular disease');
  if (hasFamilialHypercholesterolaemia === '') missing.push('familial hypercholesterolaemia');
  for (const input of inputsFor(data)) {
    if (!input.optional && input.read(data) === '') missing.push(lowerFirst(input.factor));
  }
  return missing;
}
