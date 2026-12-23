// The certificate as both front-ends hold it: one key per form question, the
// same names in the HTML wizard and here. '' is an unanswered text, date or
// option; null is an unanswered number.

/** A blank certificate: every question unanswered. */
export function emptyCertificate() {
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
