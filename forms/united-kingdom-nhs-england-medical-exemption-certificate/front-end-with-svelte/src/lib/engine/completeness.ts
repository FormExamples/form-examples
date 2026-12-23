import type { Fp92aApplication } from './types';
import { ageInYears, isFilled, looksLikeNhsNumber } from './utils';

/**
 * What the paper FP92A needs before it can be decided and posted. Pregnancy and
 * education are here because either answer can send the patient to another route.
 */
export const REQUIRED_ITEMS: {
  id: string;
  label: string;
  isMissing: (d: Fp92aApplication) => boolean;
}[] = [
  {
    id: 'PRACTITIONER-NAME',
    label: 'practitioner name',
    isMissing: (d) => !isFilled(d.practitionerName)
  },
  {
    id: 'PRACTITIONER-REG',
    label: 'practitioner registration body and number',
    isMissing: (d) => !isFilled(d.registrationBody) || !isFilled(d.registrationNumber)
  },
  { id: 'PRACTICE-NAME', label: 'practice name', isMissing: (d) => !isFilled(d.practiceName) },
  {
    id: 'COMPLETION-DATE',
    label: 'date of completion',
    isMissing: (d) => !isFilled(d.completedDate)
  },
  {
    id: 'PATIENT-NAME',
    label: 'patient surname and forenames',
    isMissing: (d) => !isFilled(d.patientFamilyName) || !isFilled(d.patientGivenName)
  },
  {
    id: 'PATIENT-DOB',
    label: 'patient date of birth',
    isMissing: (d) => ageInYears(d.patientBirthDate) === null
  },
  {
    id: 'PATIENT-ADDRESS',
    label: 'patient address and postcode',
    isMissing: (d) => !isFilled(d.patientAddress) || !isFilled(d.patientPostcode)
  },
  {
    id: 'NHS-NUMBER',
    label: '10-digit NHS number',
    isMissing: (d) => !looksLikeNhsNumber(d.patientNhsNumber)
  },
  {
    id: 'EDUCATION',
    label: 'full-time education (patient aged 16 to 18)',
    isMissing: (d) => {
      const age = ageInYears(d.patientBirthDate);
      return age !== null && age >= 16 && age <= 18 && d.fullTimeEducation === '';
    }
  },
  {
    id: 'PREGNANCY',
    label: 'pregnancy status',
    isMissing: (d) => d.patientSex !== 'male' && d.pregnancyStatus === ''
  },
  {
    id: 'RECORDS-ACCESS',
    label: "confirmed access to the patient's medical records",
    isMissing: (d) => d.recordsAccess !== 'yes'
  },
  {
    id: 'SIGNATURE',
    label: 'practitioner signature',
    isMissing: (d) => d.signaturePresent !== 'yes'
  }
];

/** Labels of the required parts that are still missing, in form order. */
export function missingItems(data: Fp92aApplication): string[] {
  return REQUIRED_ITEMS.filter((item) => item.isMissing(data)).map((item) => item.label);
}

/** The first eight names, then a count of the rest, so a blank form stays readable. */
export function listItems(items: string[]): string {
  const shown = items.slice(0, 8).join(', ');
  return items.length > 8 ? `${shown} and ${items.length - 8} more` : shown;
}
