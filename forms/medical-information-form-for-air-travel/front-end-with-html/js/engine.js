// Medical Information Form for Air Travel (MEDIF): form fields and the grading
// engine, for form-app.js and the headless test tools. No DOM. The rules are in
// fitness-rules.js and follow doc/fitness-band-rules.md; the SvelteKit front end
// has the same modules.
import { evaluateFitness } from './composite-grader.js';
import { bandRank, fitnessBandLabel, fitnessBandText } from './utils.js';

// Every field name expected by the engine and persisted state. Used by
// `collectFormData()` to drive a deterministic order and by progress
// tracking to know how many fields are total.
const FIELD_NAMES = [
  // Step 1
  'submitterName','submitterRole','submitterEmail','submitterPhone',
  'submitterOrganisation','airlineBookingReference',
  // Step 2
  'passengerName','passengerDateOfBirth','passengerSex',
  'passengerNationality','passengerPassportNumber',
  'passengerNationalHealthId','passengerAddress','emergencyContact',
  // Step 3
  'airlineIataCode','airlineName','outboundFlightNumber','outboundDate',
  'outboundOriginIata','outboundDestinationIata','returnFlightNumber',
  'returnDate','cabinClass','sectorDurationMinutes',
  'transitAirportsIata','specialAssistanceCodes',
  // Step 4
  'reasonEquipment','reasonRecentAcuteEvent','reasonUnstableCondition',
  'reasonCommunicableDisease','reasonPregnancy','reasonMobilityEscort',
  'reasonPsychiatric',
  // Step 5
  'physicianName','physicianSpecialty','physicianRegistrationNumber',
  'physicianClinic','physicianEmail','physicianPhone','physicianAddress',
  // Step 6
  'primaryDiagnosis','icd10Codes','diagnosisDate','currentTreatment',
  'lastAdmissionDate','lastDischargeDate','lastSpecialistReviewDate',
  // Step 7
  'restingSystolicBp','restingDiastolicBp','restingHeartRate','nyhaClass',
  'recentMiDate','recentStentDate','onAnticoagulant','pacemakerOrIcd',
  'unstableAngina','exerciseToleranceMetres',
  // Step 8
  'restingSpo2Percent','predictedInflightSpo2Percent',
  'hypoxicChallengeResult','recentPneumothoraxDate','asthmaSeverity',
  'copdSeverity','cpapOrBipapUse','recentPulmonaryEmbolismDate',
  // Step 9
  'lastSurgeryDate','lastSurgerySite','cabinGasRisk',
  'recentFractureCast','recentDvtDate','scubaDivingWithin24h',
  'recentStrokeDate',
  // Step 10
  'isPregnant','gestationWeeks','pregnancyType',
  'pregnancyComplications','expectedDeliveryDate','obstetricianContact',
  // Step 11
  'communicableDiseaseStatus','lastSymptomDate','isolationRequired',
  'vaccinationStatus','currentAntimicrobials',
  // Step 12
  'requiresSupplementalOxygen','oxygenFlowRateLpm','oxygenDuration',
  'requiresPoc','pocMakeModel','pocBatteryHours',
  'requiresStretcher','requiresIncubator','requiresIvPump',
  'requiresMedicalEscort','requiresExtraSeat',
  'requiresAccessibleLavatory','wheelchairType','accompanyingCarer',
  // Step 13
  'regularMedications','controlledDrugs',
  'dangerousGoodsBatteryDeclaration','sharpsInCabin',
  'refrigeratedMedication','customsDocumentationAvailable',
  'haemoglobinGPerL',
  // Step 14
  'physicianDeclaration','physicianSignatureName',
  'physicianSignatureDate','validUntilDate','additionalNotes'
];

const NUMERIC_FIELDS = [
  'sectorDurationMinutes','restingSystolicBp','restingDiastolicBp',
  'restingHeartRate','exerciseToleranceMetres','restingSpo2Percent',
  'predictedInflightSpo2Percent','gestationWeeks','oxygenFlowRateLpm',
  'pocBatteryHours','haemoglobinGPerL'
];

function isNumericField(name) {
  return NUMERIC_FIELDS.indexOf(name) !== -1;
}

function isDateField(name) {
  return /Date$/.test(name);
}

/**
 * Build a fresh, fully-blank MEDIF in the flat shape form-app.js's
 * collectFormData() produces and evaluateFitness() consumes: every
 * FIELD_NAMES entry present, '' for text / enum fields and null for numeric
 * and date fields. `evaluateFitness(emptyMedif())` has no band: nothing is answered.
 */
function emptyMedif() {
  const out = {};
  for (const name of FIELD_NAMES) {
    out[name] = isNumericField(name) || isDateField(name) ? null : '';
  }
  return out;
}

function isAnswered(name, value) {
  if (isNumericField(name)) {
    return value !== null && value !== undefined && !Number.isNaN(value);
  }
  return value !== null && value !== undefined && String(value).trim() !== '';
}

function answeredCount(data) {
  let n = 0;
  for (const name of FIELD_NAMES) {
    if (isAnswered(name, data[name])) n += 1;
  }
  return n;
}

export {
  FIELD_NAMES, emptyMedif, isNumericField, isDateField, isAnswered, answeredCount,
  bandRank, fitnessBandLabel, fitnessBandText, evaluateFitness
};
