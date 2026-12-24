import { emptyCertificate, type Certificate, type ValidityStatus } from '#lib/engine/types.js';
import { addDays, validateCertificate } from '#lib/engine/validation-rules.js';

/** A sample certificate: an identifier plus the full data the engine validates. */
export interface SampleCertificate {
  id: string;
  vaccineeName: string;
  issuedDate: string;
  data: Certificate;
}

/** A row in the registry dashboard, derived by running the shared engine. */
export interface DashboardRow {
  id: string;
  vaccineeName: string;
  centre: string;
  issuingCountry: string;
  primaryDisease: string;
  vaccinationDate: string;
  validityStatus: ValidityStatus;
  errorCount: number;
  warningCount: number;
}

/** A clean, valid yellow-fever certificate (lifetime validity, fully signed and stamped). */
function validYellowFever(): Certificate {
  const c = emptyCertificate();
  c.centreName = 'St Pancras Travel Clinic';
  c.whoDesignationReference = 'GBR-YF-014';
  c.centreCountryAlpha3 = 'GBR';
  c.uniformStamp = 'data:image/png;base64,stamp';
  c.clinicianName = 'Dr A. Lovelace';
  c.clinicianProfessionalStatus = 'MD';
  c.clinicianRegistrationBody = 'GMC';
  c.clinicianRegistrationNumber = '7654321';
  c.patientFamilyName = 'Lovelace';
  c.patientGivenName = 'Ada';
  c.patientSignature = 'Ada Lovelace';
  c.patientBirthDate = '1990-12-10';
  c.patientSex = 'female';
  c.patientNationalityAlpha3 = 'GBR';
  c.patientTravelDocumentKind = 'passport';
  c.patientTravelDocumentNumber = 'GBR123456';
  c.consentedToDataSharing = 'yes';
  c.destinationCountriesAlpha3 = 'KEN TZA';
  c.plannedArrivalDate = '2026-03-01';
  c.purposeOfTravel = 'tourism';
  c.declaredPregnancy = 'no';
  c.declaredBreastfeeding = 'no';
  c.declaredImmunosuppression = 'no';
  c.entryDisease = 'yellow-fever';
  c.entryVaccineName = 'Stamaril';
  c.entryManufacturer = 'Sanofi';
  c.entryBatchNumber = 'YF-K2391';
  c.entryRoute = 'subcutaneous';
  c.entryAnatomicalSite = 'left-deltoid';
  c.entryDoseAmountValue = 0.5;
  c.entryDoseAmountUnit = 'mL';
  c.entryVaccinationDate = '2026-02-12';
  c.entryVaccinationTime = '11:24';
  c.entryClinicianSignature = 'data:image/png;base64,sig';
  c.entryClinicianProfessionalStatus = 'RN';
  c.entryValidityStartsOn = addDays('2026-02-12', 10);
  c.entryValidityEndsOn = '';
  c.entryValidityIsLifetime = 'yes';
  c.entryCentreStampImage = 'data:image/png;base64,stamp';
  c.entryCentreStampApplied = 'yes';
  return c;
}

/** A valid polio certificate with an explicit one-year validity end date. */
function validPolio(): Certificate {
  const c = emptyCertificate();
  c.centreName = 'Bamako Travel Clinic';
  c.whoDesignationReference = 'MLI-PV-002';
  c.centreCountryAlpha3 = 'MLI';
  c.uniformStamp = 'data:image/png;base64,stamp';
  c.clinicianName = 'Dr I. Diallo';
  c.clinicianProfessionalStatus = 'MD';
  c.clinicianRegistrationBody = 'CNOM';
  c.clinicianRegistrationNumber = 'ML-4188';
  c.patientFamilyName = 'Diallo';
  c.patientGivenName = 'Idrissa';
  c.patientSignature = 'Idrissa Diallo';
  c.patientBirthDate = '1985-06-02';
  c.patientSex = 'male';
  c.patientNationalityAlpha3 = 'MLI';
  c.patientTravelDocumentKind = 'passport';
  c.patientTravelDocumentNumber = 'MLI778812';
  c.consentedToDataSharing = 'yes';
  c.destinationCountriesAlpha3 = 'FRA';
  c.plannedArrivalDate = '2026-03-15';
  c.purposeOfTravel = 'business';
  c.entryDisease = 'polio';
  c.entryVaccineName = 'IPV';
  c.entryManufacturer = 'GSK';
  c.entryBatchNumber = 'PV-D4188';
  c.entryRoute = 'intramuscular';
  c.entryAnatomicalSite = 'right-deltoid';
  c.entryDoseAmountValue = 0.5;
  c.entryDoseAmountUnit = 'mL';
  c.entryVaccinationDate = '2026-02-19';
  c.entryVaccinationTime = '08:00';
  c.entryClinicianSignature = 'data:image/png;base64,sig';
  c.entryClinicianProfessionalStatus = 'RN';
  c.entryValidityStartsOn = '2026-02-19';
  c.entryValidityEndsOn = '2027-02-19';
  c.entryValidityIsLifetime = 'no';
  c.entryCentreStampImage = 'data:image/png;base64,stamp';
  c.entryCentreStampApplied = 'yes';
  return c;
}

/** An incomplete certificate: no manufacturer, batch, clinician signature or stamp. */
function incompleteYellowFever(): Certificate {
  const c = emptyCertificate();
  c.centreName = 'Stockholm Vaccination Centre';
  c.whoDesignationReference = '';
  c.centreCountryAlpha3 = 'SWE';
  c.uniformStamp = '';
  c.clinicianName = 'Dr S. Lindqvist';
  c.clinicianProfessionalStatus = 'MD';
  c.clinicianRegistrationBody = '';
  c.clinicianRegistrationNumber = '';
  c.patientFamilyName = 'Lindqvist';
  c.patientGivenName = 'Sara';
  c.patientSignature = 'Sara Lindqvist';
  c.patientBirthDate = '1995-09-09';
  c.patientSex = 'female';
  c.patientNationalityAlpha3 = 'SWE';
  c.patientTravelDocumentKind = 'passport';
  c.patientTravelDocumentNumber = 'SWE551020';
  c.destinationCountriesAlpha3 = 'BRA';
  c.purposeOfTravel = 'tourism';
  c.declaredPregnancy = 'no';
  c.declaredBreastfeeding = 'no';
  c.declaredImmunosuppression = 'no';
  c.entryDisease = 'yellow-fever';
  c.entryVaccineName = 'Stamaril';
  c.entryManufacturer = '';
  c.entryBatchNumber = '';
  c.entryRoute = 'subcutaneous';
  c.entryAnatomicalSite = 'left-deltoid';
  c.entryVaccinationDate = '2026-05-09';
  c.entryValidityStartsOn = addDays('2026-05-09', 10);
  c.entryValidityIsLifetime = 'yes';
  c.entryCentreStampImage = '';
  c.entryCentreStampApplied = '';
  return c;
}

/** A valid COVID-19 certificate with a declared pregnancy warning. */
function validWithWarning(): Certificate {
  const c = emptyCertificate();
  c.centreName = 'Osaka International Clinic';
  c.whoDesignationReference = 'JPN-YF-031';
  c.centreCountryAlpha3 = 'JPN';
  c.uniformStamp = 'data:image/png;base64,stamp';
  c.clinicianName = 'Dr Y. Sato';
  c.clinicianProfessionalStatus = 'MD';
  c.clinicianRegistrationBody = 'JMA';
  c.clinicianRegistrationNumber = 'JP-2202';
  c.patientFamilyName = 'Sato';
  c.patientGivenName = 'Yuki';
  c.patientSignature = 'Yuki Sato';
  c.patientBirthDate = '1992-04-18';
  c.patientSex = 'female';
  c.patientNationalityAlpha3 = 'JPN';
  c.patientTravelDocumentKind = 'passport';
  c.patientTravelDocumentNumber = 'JPN220211';
  c.consentedToDataSharing = 'yes';
  c.destinationCountriesAlpha3 = 'KEN';
  c.plannedArrivalDate = '2026-04-10';
  c.purposeOfTravel = 'humanitarian';
  c.declaredPregnancy = 'yes';
  c.entryDisease = 'covid-19';
  c.entryVaccineName = 'Comirnaty';
  c.entryManufacturer = 'Pfizer-BioNTech';
  c.entryBatchNumber = 'CO-PFI-2202';
  c.entryRoute = 'intramuscular';
  c.entryAnatomicalSite = 'left-deltoid';
  c.entryDoseAmountValue = 0.3;
  c.entryDoseAmountUnit = 'mL';
  c.entryVaccinationDate = '2026-03-12';
  c.entryClinicianSignature = 'data:image/png;base64,sig';
  c.entryClinicianProfessionalStatus = 'RN';
  c.entryValidityStartsOn = '2026-03-12';
  c.entryValidityEndsOn = '2027-03-12';
  c.entryValidityIsLifetime = 'no';
  c.entryCentreStampImage = 'data:image/png;base64,stamp';
  c.entryCentreStampApplied = 'yes';
  return c;
}

/** The sample certificates, keyed by stable id (used to seed the wizard). */
export const sampleCertificates: SampleCertificate[] = [
  {
    id: 'ICVP-2026-0001',
    vaccineeName: 'Lovelace, Ada',
    issuedDate: '2026-02-12',
    data: validYellowFever()
  },
  {
    id: 'ICVP-2026-0002',
    vaccineeName: 'Diallo, Idrissa',
    issuedDate: '2026-02-19',
    data: validPolio()
  },
  {
    id: 'ICVP-2026-0003',
    vaccineeName: 'Lindqvist, Sara',
    issuedDate: '2026-05-09',
    data: incompleteYellowFever()
  },
  {
    id: 'ICVP-2026-0004',
    vaccineeName: 'Sato, Yuki',
    issuedDate: '2026-03-12',
    data: validWithWarning()
  }
];

/** Dashboard rows derived by running the shared engine over each sample. */
export const sampleCertificateRows: DashboardRow[] = sampleCertificates.map((s) => {
  const report = validateCertificate(s.data);
  return {
    id: s.id,
    vaccineeName: s.vaccineeName,
    centre: s.data.centreName,
    issuingCountry: s.data.centreCountryAlpha3,
    primaryDisease: s.data.entryDisease,
    vaccinationDate: s.data.entryVaccinationDate,
    validityStatus: report.validityStatus,
    errorCount: report.firedRules.filter((r) => r.severity === 'error').length,
    warningCount: report.firedRules.filter((r) => r.severity === 'warning').length
  };
});
