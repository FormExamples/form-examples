import { QRISK3_INPUTS } from './rules.js';

// QRISK3 input record. This form does not calculate a QRISK3 result: the published
// algorithm is licensed software, and a substitute formula would give a number that
// is not a QRISK3 risk. The grader says whether QRISK3 is valid for the patient and
// whether every input is recorded; the result comes from https://qrisk.org.

/** Erectile dysfunction is asked only of men. */
function inputsFor(data) {
  return QRISK3_INPUTS.filter((i) => !i.menOnly || data.identification.sex === 'male');
}

function lowerFirst(text) {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** Why QRISK3 is not valid for this patient, in words. */
export function eligibilityReasons(data) {
  const { hasEstablishedCvd, hasFamilialHypercholesterolaemia } = data.eligibility;
  const { age } = data.identification;
  const reasons = [];
  if (hasEstablishedCvd === 'yes') reasons.push('established cardiovascular disease');
  if (hasFamilialHypercholesterolaemia === 'yes') reasons.push('familial hypercholesterolaemia');
  if (age !== null && age < 25) reasons.push('age below 25');
  if (age !== null && age > 84) reasons.push('age above 84');
  return reasons;
}

/** What is still unanswered among the eligibility questions and the inputs. */
export function missingItems(data) {
  const { hasEstablishedCvd, hasFamilialHypercholesterolaemia } = data.eligibility;
  const missing = [];
  if (hasEstablishedCvd === '') missing.push('established cardiovascular disease');
  if (hasFamilialHypercholesterolaemia === '') missing.push('familial hypercholesterolaemia');
  for (const input of inputsFor(data)) {
    if (!input.optional && input.read(data) === '') missing.push(lowerFirst(input.factor));
  }
  return missing;
}

/**
 * The state of the record. The percentage, band, heart age and linear predictor are
 * always withheld; the fields stay so that a stored record keeps its shape.
 */
export function calculateQrisk3Grade(data) {
  const reasons = eligibilityReasons(data);
  const missing = missingItems(data);
  const complete = missing.length === 0 ? 'complete' : 'incomplete';
  return {
    tenYearRiskPercent: null,
    riskBand: '',
    heartAge: null,
    linearPredictor: null,
    inputStatus: reasons.length > 0 ? 'not-eligible' : complete,
    eligibilityReasons: reasons,
    missingItems: missing,
    inputs: inputsFor(data).map((i) => ({ id: i.id, factor: i.factor, value: i.read(data) }))
  };
}
