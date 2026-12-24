import type { EligibilityResult, Fp92aApplication, Outcome } from '#lib/engine/types.js';
import { evaluateFp92a } from '#lib/engine/fp92a-validator.js';
import { emptyApplication } from '#lib/engine/factory.js';

/** A sample FP92A application: an identifier and the full data the engine grades. */
export interface SampleApplication {
  id: string;
  patientName: string;
  completionDate: string;
  data: Fp92aApplication;
}

/** A row in the practitioner dashboard, derived by running the shared engine. */
export interface DashboardRow {
  id: string;
  patientName: string;
  practitionerName: string;
  completionDate: string;
  conditionCount: number;
  outcome: Outcome;
  validUntil: string;
  flagCount: number;
}

/** Eligible: myxoedema on thyroid-hormone replacement, fully attested. */
function eligibleMyxoedema(): Fp92aApplication {
  const d = emptyApplication();
  d.practitionerName = 'Dr A. Stevens';
  d.practitionerRole = 'gp';
  d.registrationBody = 'GMC';
  d.registrationNumber = '1234567';
  d.practiceName = 'Riverside Surgery';
  d.completedDate = '2026-05-10';
  d.patientTitle = 'Mrs';
  d.patientFamilyName = 'Hughes';
  d.patientGivenName = 'Margaret';
  d.patientBirthDate = '1968-03-11';
  d.patientSex = 'female';
  d.pregnancyStatus = 'not-pregnant';
  d.patientAddress = '12 Elm Road, Leeds';
  d.patientPostcode = 'LS1 4AB';
  d.patientNhsNumber = '9434765919';
  d.conditions.push('myxoedema');
  d.diagnosisDate = '2015-02-01';
  d.myxoedemaThyroidReplacement = 'yes';
  d.treatmentDetail = 'Levothyroxine 100 mcg daily';
  d.signaturePresent = 'yes';
  d.recordsAccess = 'yes';
  d.signedDate = '2026-05-10';
  return d;
}

/** Eligible: epilepsy on continuous anticonvulsant plus insulin-treated diabetes. */
function eligibleMultiCondition(): Fp92aApplication {
  const d = emptyApplication();
  d.practitionerName = 'Dr R. Okafor';
  d.practitionerRole = 'hospital-doctor';
  d.registrationBody = 'GMC';
  d.registrationNumber = '7654321';
  d.practiceName = 'St Mary Hospital';
  d.completedDate = '2026-05-22';
  d.patientTitle = 'Mr';
  d.patientFamilyName = "O'Connor";
  d.patientGivenName = 'Sean';
  d.patientBirthDate = '1980-05-18';
  d.patientSex = 'male';
  d.patientAddress = '5 Oak Lane, Manchester';
  d.patientPostcode = 'M1 2CD';
  d.patientNhsNumber = '6671130099';
  d.conditions.push('epilepsy-on-anticonvulsant');
  d.diagnosisDate = '2010-09-01';
  d.continuousAnticonvulsantTherapy = 'yes';
  d.treatmentDetail = 'Lamotrigine 200 mg';
  d.conditions.push('diabetes-mellitus-not-diet-only');
  d.diagnosisDate = '2018-01-01';
  d.diabetesTreatmentMode = 'insulin';
  d.signaturePresent = 'yes';
  d.recordsAccess = 'yes';
  d.signedDate = '2026-05-22';
  return d;
}

/** Ineligible: diabetes treated by diet alone (excluded variant). */
function ineligibleDietOnly(): Fp92aApplication {
  const d = emptyApplication();
  d.practitionerName = 'Dr R. Okafor';
  d.practitionerRole = 'gp';
  d.registrationBody = 'GMC';
  d.registrationNumber = '7654321';
  d.practiceName = 'Parkview Practice';
  d.completedDate = '2026-06-01';
  d.patientTitle = 'Ms';
  d.patientFamilyName = 'Khan';
  d.patientGivenName = 'Aisha';
  d.patientBirthDate = '1990-12-01';
  d.patientSex = 'female';
  d.pregnancyStatus = 'not-pregnant';
  d.patientAddress = '9 Birch Street, Birmingham';
  d.patientPostcode = 'B1 5EF';
  d.patientNhsNumber = '5012347782';
  d.conditions.push('diabetes-mellitus-not-diet-only');
  d.diagnosisDate = '2024-03-01';
  d.diabetesTreatmentMode = 'diet-only';
  d.signaturePresent = 'yes';
  d.recordsAccess = 'yes';
  d.signedDate = '2026-06-01';
  return d;
}

/** Requires clarification: cancer declared with histology still pending. */
function requiresClarificationCancer(): Fp92aApplication {
  const d = emptyApplication();
  d.practitionerName = 'Dr P. Lin';
  d.practitionerRole = 'hospital-doctor';
  d.registrationBody = 'GMC';
  d.registrationNumber = '2468013';
  d.practiceName = 'City Oncology Centre';
  d.completedDate = '2026-06-12';
  d.patientTitle = 'Mrs';
  d.patientFamilyName = 'Davies';
  d.patientGivenName = 'Eleanor';
  d.patientBirthDate = '1972-08-30';
  d.patientSex = 'female';
  d.pregnancyStatus = 'not-pregnant';
  d.patientAddress = '21 Maple Close, Cardiff';
  d.patientPostcode = 'CF1 7GH';
  d.patientNhsNumber = '2105584476';
  d.conditions.push('cancer-or-effects');
  d.diagnosisDate = '2026-05-20';
  d.cancerSite = 'Breast';
  d.cancerTreatmentPhase = 'active-treatment';
  d.histologyConfirmed = 'pending';
  d.signaturePresent = 'yes';
  d.recordsAccess = 'yes';
  d.signedDate = '2026-06-12';
  return d;
}

/** The sample applications, keyed by stable id (used to seed the wizard). */
export const sampleApplications: SampleApplication[] = [
  {
    id: 'UME-2026-0001',
    patientName: 'Hughes, Margaret',
    completionDate: '2026-05-10',
    data: eligibleMyxoedema()
  },
  {
    id: 'UME-2026-0002',
    patientName: "O'Connor, Sean",
    completionDate: '2026-05-22',
    data: eligibleMultiCondition()
  },
  {
    id: 'UME-2026-0003',
    patientName: 'Khan, Aisha',
    completionDate: '2026-06-01',
    data: ineligibleDietOnly()
  },
  {
    id: 'UME-2026-0004',
    patientName: 'Davies, Eleanor',
    completionDate: '2026-06-12',
    data: requiresClarificationCancer()
  }
];

/** Eligibility result for each sample, keyed by id (used by the wizard / report). */
export const sampleResults: Record<string, EligibilityResult> = Object.fromEntries(
  sampleApplications.map((s) => [s.id, evaluateFp92a(s.data)])
);

/** Dashboard rows derived by running the shared engine over each sample. */
export const sampleApplicationRows: DashboardRow[] = sampleApplications.map((s) => {
  const r = evaluateFp92a(s.data);
  return {
    id: s.id,
    patientName: s.patientName,
    practitionerName: s.data.practitionerName,
    completionDate: s.completionDate,
    conditionCount: r.eligibleConditions.length,
    outcome: r.outcome,
    validUntil: r.validUntil,
    flagCount: r.additionalFlags.length
  };
});
