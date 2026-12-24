// The certificate as both front-ends hold it: one key per form question, the
// same names in the HTML wizard and here. '' is an unanswered text, date or
// option; null is an unanswered number.

export type Disease =
  'yellow-fever' | 'polio' | 'smallpox' | 'cholera' | 'meningococcal' | 'covid-19' | 'other' | '';

export type Sex = 'male' | 'female' | 'other' | 'unspecified' | '';

export type YesNoBlank = 'yes' | 'no' | '';

export type Severity = 'error' | 'warning';

/** 'incomplete' is a certificate with parts still missing and nothing found wrong. */
export type ValidityStatus = 'valid' | 'invalid' | 'incomplete';

export interface Certificate {
  // Step 1: centre and clinician
  centreName: string;
  centreCountryAlpha3: string;
  whoDesignationReference: string;
  uniformStamp: string;
  clinicianName: string;
  clinicianProfessionalStatus: string;
  clinicianRegistrationBody: string;
  clinicianRegistrationNumber: string;
  // Step 2: vaccinee identity
  patientGivenName: string;
  patientFamilyName: string;
  patientBirthDate: string;
  patientSex: Sex;
  patientNationalityAlpha3: string;
  patientTravelDocumentKind: string;
  patientTravelDocumentNumber: string;
  // Step 3: signature and consent
  patientSignature: string;
  consentedToDataSharing: YesNoBlank;
  // Step 4: travel context
  destinationCountriesAlpha3: string;
  plannedArrivalDate: string;
  purposeOfTravel: string;
  declaredPregnancy: YesNoBlank;
  declaredBreastfeeding: YesNoBlank;
  declaredImmunosuppression: YesNoBlank;
  // Step 5: disease and vaccine
  entryDisease: Disease;
  entryVaccineName: string;
  entryManufacturer: string;
  entryBatchNumber: string;
  entryRoute: string;
  entryAnatomicalSite: string;
  entryDoseAmountValue: number | null;
  entryDoseAmountUnit: string;
  // Step 6: administration
  entryVaccinationDate: string;
  entryVaccinationTime: string;
  entryClinicianSignature: string;
  entryClinicianProfessionalStatus: string;
  // Step 7: validity and stamp
  entryValidityStartsOn: string;
  entryValidityEndsOn: string;
  entryValidityIsLifetime: YesNoBlank;
  entryCentreStampImage: string;
  entryCentreStampApplied: YesNoBlank;
  // Step 8: summary and sign-off
  medicalWaiver: YesNoBlank;
  medicalWaiverReason: string;
  electronicSignature: string;
}

export interface FiredRule {
  code: string;
  severity: Severity;
  message: string;
}

export interface ValidationReport {
  overallValid: boolean;
  validityStatus: ValidityStatus;
  /** Start of validity as entered, or '' when not entered. */
  validFrom: string;
  /** 'lifetime' (yellow fever only), an ISO date, or '' when not known. */
  validUntil: string;
  /** Required parts of the certificate that are still blank. */
  missingItems: string[];
  firedRules: FiredRule[];
}

/** A blank certificate: every question unanswered. */
export function emptyCertificate(): Certificate {
  return {
    centreName: '',
    centreCountryAlpha3: '',
    whoDesignationReference: '',
    uniformStamp: '',
    clinicianName: '',
    clinicianProfessionalStatus: '',
    clinicianRegistrationBody: '',
    clinicianRegistrationNumber: '',
    patientGivenName: '',
    patientFamilyName: '',
    patientBirthDate: '',
    patientSex: '',
    patientNationalityAlpha3: '',
    patientTravelDocumentKind: '',
    patientTravelDocumentNumber: '',
    patientSignature: '',
    consentedToDataSharing: '',
    destinationCountriesAlpha3: '',
    plannedArrivalDate: '',
    purposeOfTravel: '',
    declaredPregnancy: '',
    declaredBreastfeeding: '',
    declaredImmunosuppression: '',
    entryDisease: '',
    entryVaccineName: '',
    entryManufacturer: '',
    entryBatchNumber: '',
    entryRoute: '',
    entryAnatomicalSite: '',
    entryDoseAmountValue: null,
    entryDoseAmountUnit: '',
    entryVaccinationDate: '',
    entryVaccinationTime: '',
    entryClinicianSignature: '',
    entryClinicianProfessionalStatus: '',
    entryValidityStartsOn: '',
    entryValidityEndsOn: '',
    entryValidityIsLifetime: '',
    entryCentreStampImage: '',
    entryCentreStampApplied: '',
    medicalWaiver: '',
    medicalWaiverReason: '',
    electronicSignature: ''
  };
}
